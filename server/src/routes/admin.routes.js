const express = require('express');
const {
  createCycle, updateCycle, getCycles,
  getUsers, createUser, updateUser,
  pushSharedGoal, getEscalations,
} = require('../controllers/admin.controller');
const { protect } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');

const router = express.Router();

router.get('/cycles', protect, requireRole('admin'), getCycles);
router.post('/cycles', protect, requireRole('admin'), createCycle);
router.put('/cycles/:id', protect, requireRole('admin'), updateCycle);

router.get('/users', protect, requireRole('admin'), getUsers);
router.post('/users', protect, requireRole('admin'), createUser);
router.put('/users/:id', protect, requireRole('admin'), updateUser);

router.post('/shared-goals', protect, requireRole('admin', 'manager'), pushSharedGoal);
router.get('/escalations', protect, requireRole('admin'), getEscalations);

module.exports = router;
