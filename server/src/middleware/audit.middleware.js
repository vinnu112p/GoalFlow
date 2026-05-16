const AuditLog = require('../models/AuditLog.model');

/**
 * Creates an audit log entry for post-lock goal changes.
 * Call this manually from controllers when editing a locked goal.
 */
const createAuditEntry = async ({ goalId, actorId, actorRole, action, fieldChanged, oldValue, newValue, reason }) => {
  try {
    await AuditLog.create({ goalId, actorId, actorRole, action, fieldChanged, oldValue, newValue, reason });
  } catch (err) {
    console.error('Audit log creation failed:', err.message);
  }
};

module.exports = { createAuditEntry };
