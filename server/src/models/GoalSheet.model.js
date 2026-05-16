const mongoose = require('mongoose');

const goalSheetSchema = new mongoose.Schema(
  {
    employeeId:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    cycleId:        { type: mongoose.Schema.Types.ObjectId, ref: 'Cycle', required: true },
    managerId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    submittedAt:    { type: Date, default: null },
    approvedAt:     { type: Date, default: null },
    sheetStatus:    { type: String, enum: ['draft', 'submitted', 'approved', 'returned'], default: 'draft' },
    totalWeightage: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Compound index: one sheet per employee per cycle
goalSheetSchema.index({ employeeId: 1, cycleId: 1 }, { unique: true });

module.exports = mongoose.model('GoalSheet', goalSheetSchema);
