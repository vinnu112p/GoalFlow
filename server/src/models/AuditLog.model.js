const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  goalId:       { type: mongoose.Schema.Types.ObjectId, ref: 'Goal' },
  actorId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  actorRole:    { type: String },
  action:       { type: String, required: true }, // e.g. 'GOAL_EDITED_POST_LOCK'
  fieldChanged: { type: String },
  oldValue:     { type: mongoose.Schema.Types.Mixed },
  newValue:     { type: mongoose.Schema.Types.Mixed },
  reason:       { type: String },
  timestamp:    { type: Date, default: Date.now },
});

module.exports = mongoose.model('AuditLog', auditLogSchema);
