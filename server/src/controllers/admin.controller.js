const Cycle = require('../models/Cycle.model');
const User = require('../models/User.model');
const Goal = require('../models/Goal.model');
const GoalSheet = require('../models/GoalSheet.model');
const SharedGoal = require('../models/SharedGoal.model');
const Escalation = require('../models/Escalation.model');

// ─── Cycle Management ─────────────────────────────────────────────────────────

const createCycle = async (req, res) => {
  try {
    const { year, name, goalSettingOpen, goalSettingClose, quarters } = req.body;

    // Deactivate existing active cycles
    await Cycle.updateMany({ isActive: true }, { isActive: false });

    const cycle = await Cycle.create({ year, name, goalSettingOpen, goalSettingClose, quarters, isActive: true });
    res.status(201).json({ success: true, data: cycle, message: 'Cycle created and set as active' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const updateCycle = async (req, res) => {
  try {
    const cycle = await Cycle.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!cycle) return res.status(404).json({ success: false, message: 'Cycle not found' });
    res.json({ success: true, data: cycle, message: 'Cycle updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getCycles = async (req, res) => {
  try {
    const cycles = await Cycle.find().sort({ createdAt: -1 });
    res.json({ success: true, data: cycles, message: 'Cycles fetched' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── User Management ──────────────────────────────────────────────────────────

const getUsers = async (req, res) => {
  try {
    const users = await User.find().populate('managerId', 'name email').sort({ createdAt: -1 });
    res.json({ success: true, data: users, message: 'Users fetched' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const createUser = async (req, res) => {
  try {
    const { name, email, password, role, department, managerId, profilePicture } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ success: false, message: 'Email already in use' });

    const user = await User.create({ name, email, password, role, department, managerId: managerId || null, profilePicture: profilePicture || '' });
    res.status(201).json({ success: true, data: user.toJSON(), message: 'User created' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const updateUser = async (req, res) => {
  try {
    const { name, role, department, managerId, isActive, profilePicture } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, role, department, managerId: managerId || null, isActive, profilePicture },
      { new: true }
    );
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: user.toJSON(), message: 'User updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── Shared Goal Push ─────────────────────────────────────────────────────────

const pushSharedGoal = async (req, res) => {
  try {
    const { thrustArea, title, description, uom, target, primaryOwnerId, recipientIds, weightage } = req.body;

    const cycle = await Cycle.findOne({ isActive: true });
    if (!cycle) return res.status(400).json({ success: false, message: 'No active cycle' });

    const sharedGoal = await SharedGoal.create({
      pushedBy: req.user._id,
      cycleId: cycle._id,
      thrustArea,
      title,
      description,
      uom,
      target,
      primaryOwnerId,
      recipients: recipientIds,
    });

    // Create a Goal doc for each recipient (title+target locked, weightage editable)
    const allRecipients = [primaryOwnerId, ...recipientIds.filter((id) => id !== primaryOwnerId)];
    for (const empId of allRecipients) {
      await Goal.create({
        employeeId: empId,
        cycleId: cycle._id,
        thrustArea,
        title,
        description,
        uom,
        target,
        weightage: weightage || 10,
        isShared: true,
        sharedFrom: sharedGoal._id,
        status: 'draft',
      });
    }

    res.status(201).json({ success: true, data: sharedGoal, message: `Shared goal pushed to ${allRecipients.length} employees` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── Escalations ──────────────────────────────────────────────────────────────

const getEscalations = async (req, res) => {
  try {
    const escalations = await Escalation.find()
      .populate('employeeId', 'name email department')
      .populate('managerId', 'name email')
      .populate('cycleId', 'name year')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: escalations, message: 'Escalations fetched' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { createCycle, updateCycle, getCycles, getUsers, createUser, updateUser, pushSharedGoal, getEscalations };
