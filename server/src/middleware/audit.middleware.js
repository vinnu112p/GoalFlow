const User = require('../models/User.model');
const Goal = require('../models/Goal.model');
const { logAction } = require('../services/audit.service');

/**
 * Creates an audit log entry for post-lock goal changes.
 * Adapted for the upgraded AuditLog schema.
 */
const createAuditEntry = async ({ goalId, actorId, actorRole, action, fieldChanged, oldValue, newValue, reason }) => {
  try {
    const [actor, goal] = await Promise.all([
      User.findById(actorId),
      Goal.findById(goalId)
    ]);
    if (!actor) return;

    await logAction({
      actor: {
        id: actor._id,
        name: actor.name,
        role: actor.role || actorRole,
      },
      action: 'GOAL_UPDATED',
      target: {
        type: 'goal',
        id: goalId,
        label: goal ? goal.title : 'Updated Goal',
      },
      metadata: {
        fieldChanged,
        oldValue,
        newValue,
        reason,
        legacyAction: action
      },
      cycleId: goal ? goal.cycleId : null,
    });
  } catch (err) {
    console.error('Audit log creation failed:', err.message);
  }
};

module.exports = { createAuditEntry };
