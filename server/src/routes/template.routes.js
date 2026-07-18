const express = require('express');
const { getTemplates, createTemplate, deleteTemplate, applyTemplate } = require('../controllers/template.controller');
const { protect } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');

const router = express.Router();

router.get('/', protect, getTemplates);
router.post('/', protect, requireRole('manager', 'admin'), createTemplate);
router.delete('/:id', protect, requireRole('manager', 'admin'), deleteTemplate);
router.post('/apply/:id', protect, requireRole('employee'), applyTemplate);

module.exports = router;
