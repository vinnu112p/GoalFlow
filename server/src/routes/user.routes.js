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

// Complete onboarding
router.patch('/onboarding-complete', protect, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { onboardingComplete: true },
      { new: true }
    );
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: user, message: 'Onboarding completed successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Update profile (e.g. profile picture, name)
router.patch('/profile', protect, async (req, res) => {
  try {
    const { name, profilePicture } = req.body;
    const updateObj = {};
    if (name) updateObj.name = name;
    if (profilePicture !== undefined) updateObj.profilePicture = profilePicture;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updateObj,
      { new: true }
    );
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: user.toJSON(), message: 'Profile updated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
