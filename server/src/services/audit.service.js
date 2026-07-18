const AuditLog = require('../models/AuditLog.model');

async function logAction({ actor, action, target, metadata, cycleId, organizationId }) {
  try {
    await AuditLog.create({
      actor: {
        userId: actor.id || actor._id,
        name: actor.name,
        role: actor.role,
      },
      action,
      target,
      metadata,
      cycleId,
      organizationId,
    });
    console.log(`[Audit] Logged: ${action} by ${actor.name} on ${target ? target.type : 'none'} (${target ? target.label : ''})`);
  } catch (err) {
    // Audit logging must be fail-safe; do not crash the primary flow
    console.error('[AuditLog] Failed to record:', err.message);
  }
}

module.exports = { logAction };
