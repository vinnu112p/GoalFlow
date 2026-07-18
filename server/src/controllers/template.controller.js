const GoalTemplate = require('../models/GoalTemplate.model');
const Goal = require('../models/Goal.model');
const GoalSheet = require('../models/GoalSheet.model');
const Cycle = require('../models/Cycle.model');
const { success, error } = require('../utils/apiResponse');
const { logAction } = require('../services/audit.service');

// GET /api/v1/templates
const getTemplates = async (req, res) => {
  try {
    const { department, role } = req.query;
    
    // Admins see everything. Employee/Manager see global templates plus their department/role templates.
    const query = {};
    if (req.user.role !== 'admin') {
      query.$or = [
        { isGlobal: true },
        { department: req.user.department },
        { role: req.user.role }
      ];
    }
    
    if (department) query.department = department;
    if (role) query.role = role;

    const templates = await GoalTemplate.find(query)
      .populate('createdBy', 'name role')
      .sort({ createdAt: -1 });

    return success(res, templates, 'Templates fetched successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

// POST /api/v1/templates
const createTemplate = async (req, res) => {
  try {
    const { name, department, role, goals, isGlobal } = req.body;
    if (!name || !goals || !goals.length) {
      return error(res, 'Template name and at least one goal are required', 400);
    }

    // Verify goals have correct shape
    for (const g of goals) {
      if (!g.title || !g.uom || !g.weightage) {
        return error(res, 'Each goal must contain title, uom, and weightage', 400);
      }
    }

    const template = await GoalTemplate.create({
      name,
      department: department || req.user.department || '',
      role: role || '',
      goals,
      isGlobal: !!isGlobal,
      createdBy: req.user._id,
    });

    await logAction({
      actor: req.user,
      action: 'CYCLE_CREATED', // Closest general action, or we can use another string if supported
      target: { type: 'template', id: template._id, label: template.name },
      metadata: { goalsCount: goals.length }
    });

    return success(res, template, 'Goal template created successfully', 201);
  } catch (err) {
    return error(res, err.message, 500);
  }
};

// DELETE /api/v1/templates/:id
const deleteTemplate = async (req, res) => {
  try {
    const { id } = req.params;
    const template = await GoalTemplate.findById(id);
    if (!template) {
      return error(res, 'Template not found', 404);
    }

    // Only creator or admin can delete
    if (req.user.role !== 'admin' && template.createdBy.toString() !== req.user._id.toString()) {
      return error(res, 'Unauthorized to delete this template', 403);
    }

    await template.deleteOne();

    return success(res, null, 'Template deleted successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

// POST /api/v1/templates/apply/:id
const applyTemplate = async (req, res) => {
  try {
    const { id } = req.params;
    const cycle = await Cycle.findOne({ isActive: true });
    if (!cycle) {
      return error(res, 'No active cycle found', 400);
    }

    const [template, sheet] = await Promise.all([
      GoalTemplate.findById(id),
      GoalSheet.findOne({ employeeId: req.user._id, cycleId: cycle._id })
    ]);

    if (!template) {
      return error(res, 'Template not found', 404);
    }

    if (sheet && (sheet.sheetStatus === 'submitted' || sheet.sheetStatus === 'approved')) {
      return error(res, 'Cannot apply template to a submitted or approved sheet', 400);
    }

    // Delete existing goals for this cycle (since they are overwriting/applying a fresh template)
    await Goal.deleteMany({ employeeId: req.user._id, cycleId: cycle._id });

    // Instantiate goals from template
    const newGoalsData = template.goals.map(g => ({
      employeeId: req.user._id,
      cycleId: cycle._id,
      thrustArea: g.thrustArea || 'General',
      title: g.title,
      description: g.description || '',
      uom: g.uom,
      target: g.target ?? null,
      weightage: g.weightage,
      status: 'draft',
      isLocked: false
    }));

    const createdGoals = await Goal.create(newGoalsData);

    // Create or reset GoalSheet
    if (sheet) {
      sheet.sheetStatus = 'draft';
      sheet.managerComment = '';
      await sheet.save();
    } else {
      await GoalSheet.create({
        employeeId: req.user._id,
        cycleId: cycle._id,
        managerId: req.user.managerId || null,
        sheetStatus: 'draft'
      });
    }

    // Update usage count
    template.usageCount += 1;
    await template.save();

    await logAction({
      actor: req.user,
      action: 'GOALS_CLONED',
      target: { type: 'sheet', id: template._id, label: `Applied template ${template.name}` },
      cycleId: cycle._id,
      metadata: { goalsCount: createdGoals.length }
    });

    return success(res, createdGoals, 'Template applied successfully. Goals loaded into draft sheet.');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

module.exports = {
  getTemplates,
  createTemplate,
  deleteTemplate,
  applyTemplate
};
