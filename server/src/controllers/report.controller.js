const Goal = require('../models/Goal.model');
const GoalSheet = require('../models/GoalSheet.model');
const AuditLog = require('../models/AuditLog.model');
const Cycle = require('../models/Cycle.model');
const User = require('../models/User.model');
const CheckIn = require('../models/CheckIn.model');
const { generateAchievementReport } = require('../services/export.service');

// ─── GET /api/reports/achievement ────────────────────────────────────────────
const getAchievementReport = async (req, res) => {
  try {
    const cycle = await Cycle.findOne({ isActive: true });
    if (!cycle) return res.json({ success: true, data: [], message: 'No active cycle' });

    let employeeFilter = {};
    if (req.user.role === 'manager') {
      const team = await User.find({ managerId: req.user._id, isActive: true });
      employeeFilter = { employeeId: { $in: team.map((m) => m._id) } };
    }

    const goals = await Goal.find({ cycleId: cycle._id, ...employeeFilter })
      .populate('employeeId', 'name department');

    const report = goals.map((g) => {
      const getQ = (q) => g.achievements.find((a) => a.quarter === q);
      return {
        employeeName: g.employeeId?.name,
        department: g.employeeId?.department,
        thrustArea: g.thrustArea,
        title: g.title,
        uom: g.uom,
        target: g.target,
        weightage: g.weightage,
        status: g.status,
        q1Actual: getQ('Q1')?.actual,
        q1Score: getQ('Q1')?.progressScore,
        q2Actual: getQ('Q2')?.actual,
        q2Score: getQ('Q2')?.progressScore,
        q3Actual: getQ('Q3')?.actual,
        q3Score: getQ('Q3')?.progressScore,
        q4Actual: getQ('Q4')?.actual,
        q4Score: getQ('Q4')?.progressScore,
      };
    });

    res.json({ success: true, data: report, message: 'Achievement report fetched' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── GET /api/reports/completion ─────────────────────────────────────────────
const getCompletionReport = async (req, res) => {
  try {
    const cycle = await Cycle.findOne({ isActive: true });
    if (!cycle) return res.json({ success: true, data: [], message: 'No active cycle' });

    let userFilter = {};
    if (req.user.role === 'manager') {
      const team = await User.find({ managerId: req.user._id, isActive: true });
      userFilter = { _id: { $in: team.map((m) => m._id) } };
    } else {
      userFilter = { role: 'employee', isActive: true };
    }

    const employees = await User.find(userFilter);

    const result = await Promise.all(
      employees.map(async (emp) => {
        const goals = await Goal.find({ employeeId: emp._id, cycleId: cycle._id, isLocked: true });
        const quarters = ['Q1', 'Q2', 'Q3', 'Q4'];
        const completion = {};
        for (const q of quarters) {
          const checkIns = await CheckIn.find({ employeeId: emp._id, quarter: q });
          completion[q] = goals.length > 0 ? Math.round((checkIns.length / goals.length) * 100) : 0;
        }
        return { employee: emp, goalCount: goals.length, completion };
      })
    );

    res.json({ success: true, data: result, message: 'Completion report fetched' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── GET /api/reports/export ──────────────────────────────────────────────────
const exportReport = async (req, res) => {
  try {
    const format = req.query.format === 'csv' ? 'csv' : 'xlsx';
    const cycle = await Cycle.findOne({ isActive: true });
    if (!cycle) return res.status(400).json({ success: false, message: 'No active cycle' });

    let employeeFilter = {};
    if (req.user.role === 'manager') {
      const team = await User.find({ managerId: req.user._id, isActive: true });
      employeeFilter = { employeeId: { $in: team.map((m) => m._id) } };
    }

    const goals = await Goal.find({ cycleId: cycle._id, ...employeeFilter }).populate('employeeId', 'name department');

    const data = goals.map((g) => {
      const getQ = (q) => g.achievements.find((a) => a.quarter === q);
      return {
        employeeName: g.employeeId?.name,
        department: g.employeeId?.department,
        thrustArea: g.thrustArea,
        title: g.title,
        uom: g.uom,
        target: g.target,
        weightage: g.weightage,
        status: g.status,
        q1Actual: getQ('Q1')?.actual,
        q1Score: getQ('Q1')?.progressScore,
        q2Actual: getQ('Q2')?.actual,
        q2Score: getQ('Q2')?.progressScore,
        q3Actual: getQ('Q3')?.actual,
        q3Score: getQ('Q3')?.progressScore,
        q4Actual: getQ('Q4')?.actual,
        q4Score: getQ('Q4')?.progressScore,
      };
    });

    const buffer = generateAchievementReport(data, format);
    
    if (format === 'csv') {
      res.setHeader('Content-Disposition', 'attachment; filename="goalflow-report.csv"');
      res.setHeader('Content-Type', 'text/csv');
    } else {
      res.setHeader('Content-Disposition', 'attachment; filename="goalflow-report.xlsx"');
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    }
    
    res.send(buffer);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── GET /api/reports/audit ───────────────────────────────────────────────────
const getAuditLogs = async (req, res) => {
  try {
    const { page = 1, limit = 50, startDate, endDate, actorId, action } = req.query;
    const filter = {};
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }
    if (actorId) filter['actor.userId'] = actorId;
    if (action) filter.action = action;

    const logs = await AuditLog.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await AuditLog.countDocuments(filter);

    res.json({ success: true, data: { logs, total, page: Number(page), limit: Number(limit) }, message: 'Audit logs fetched' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAchievementReport, getCompletionReport, exportReport, getAuditLogs };
