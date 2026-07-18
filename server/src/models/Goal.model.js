const mongoose = require('mongoose');

const achievementSchema = new mongoose.Schema(
  {
    quarter:        { type: String, enum: ['Q1', 'Q2', 'Q3', 'Q4'], required: true },
    actual:         { type: Number, default: null },
    actualDate:     { type: Date, default: null },
    progressStatus: { type: String, enum: ['not_started', 'on_track', 'completed'], default: 'not_started' },
    progressScore:  { type: Number, default: 0 },
    managerComment: { type: String, trim: true, default: null },
    loggedAt:       { type: Date, default: Date.now },
    // Blocker fields
    isBlocked:      { type: Boolean, default: false },
    blockerReason:  { type: String, maxlength: 200, default: '' },
    blockerFlaggedAt:{ type: Date, default: null },
  },
  { _id: false }
);

const goalSchema = new mongoose.Schema(
  {
    employeeId:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    cycleId:        { type: mongoose.Schema.Types.ObjectId, ref: 'Cycle', required: true },
    thrustArea:     { type: String, required: true, trim: true },
    title:          { type: String, required: true, trim: true, maxlength: 200 },
    description:    { type: String, trim: true, maxlength: 500 },
    uom:            { type: String, enum: ['numeric_min', 'numeric_max', 'timeline', 'zero'], required: true },
    target:         { type: Number, default: null },
    targetDate:     { type: Date, default: null },
    weightage:      { type: Number, required: true, min: 10, max: 100 },
    status:         { type: String, enum: ['draft', 'submitted', 'approved', 'returned'], default: 'draft' },
    isLocked:       { type: Boolean, default: false },
    reapprovalRequired: { type: Boolean, default: false },
    isShared:       { type: Boolean, default: false },
    sharedFrom:     { type: mongoose.Schema.Types.ObjectId, ref: 'SharedGoal', default: null },
    achievements:   [achievementSchema],
    managerComment: { type: String, trim: true },
    dependsOn:      [{ type: mongoose.Schema.Types.ObjectId, ref: 'Goal' }],
    isBlocked:      { type: Boolean, default: false },
    blockReason:    { type: String, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Goal', goalSchema);
