const mongoose = require('mongoose');

const escalationSchema = new mongoose.Schema({
  employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  managerId:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  cycleId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Cycle' },
  type:       { type: String, enum: ['GOAL_NOT_SUBMITTED', 'APPROVAL_PENDING'], required: true },
  resolvedAt: { type: Date, default: null },
  createdAt:  { type: Date, default: Date.now },
});

module.exports = mongoose.model('Escalation', escalationSchema);
