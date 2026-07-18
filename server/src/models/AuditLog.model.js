const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    actor: {
      userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
      name: String,
      role: { type: String, enum: ['employee', 'manager', 'admin'] },
    },
    action: {
      type: String,
      enum: [
        'GOAL_CREATED', 'GOAL_UPDATED', 'GOAL_DELETED', 'GOAL_SUBMITTED',
        'GOAL_APPROVED', 'GOAL_RETURNED', 'GOAL_UNLOCKED', 'GOAL_TRIAGED',
        'CHECKIN_LOGGED', 'BLOCKER_FLAGGED', 'COMMENT_ADDED',
        'CYCLE_CREATED', 'CYCLE_CLOSED',
        'USER_INVITED', 'USER_ROLE_CHANGED',
        'CERTIFICATE_GENERATED', 'REPORT_EXPORTED',
        'GOALS_CLONED',
        'GOAL_BLOCKED', 'GOAL_UNBLOCKED', 'BLOCK_REASON_UPDATED',
      ],
      required: true,
    },
    target: {
      type: { type: String }, // 'goal', 'user', 'cycle', 'checkin'
      id: mongoose.Schema.Types.ObjectId,
      label: String,          // Human-readable label e.g. goal title
    },
    metadata: mongoose.Schema.Types.Mixed, // Extra context (old value, new value, etc.)
    cycleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Cycle' },
    organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization' },
  },
  { timestamps: true }
);

// TTL index — auto-delete logs older than 1 year to save storage
auditLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 365 * 24 * 60 * 60 });

// Query indexes for fast search and pagination
auditLogSchema.index({ 'actor.userId': 1, createdAt: -1 });
auditLogSchema.index({ action: 1 });
auditLogSchema.index({ 'target.id': 1, createdAt: -1 }); // Used for goal-specific timelines

module.exports = mongoose.model('AuditLog', auditLogSchema);
