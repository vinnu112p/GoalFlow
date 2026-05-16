const express = require('express');
const User = require('../models/User.model');
const { protect } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');

const router = express.Router();

// Get all employees (for manager/admin dropdowns)
router.get('/', protect, requireRole('manager', 'admin'), async (req, res) => {
  try {
    const users = await User.find({ isActive: true }).select('name email role department managerId');
    res.json({ success: true, data: users, message: 'Users fetched' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get employees under a manager
router.get('/my-team', protect, requireRole('manager'), async (req, res) => {
  try {
    const team = await User.find({ managerId: req.user._id, isActive: true }).select('name email department');
    res.json({ success: true, data: team, message: 'Team fetched' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
