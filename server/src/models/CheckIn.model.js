const mongoose = require('mongoose');

const checkInSchema = new mongoose.Schema(
  {
    goalId:         { type: mongoose.Schema.Types.ObjectId, ref: 'Goal', required: true },
    employeeId:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    quarter:        { type: String, enum: ['Q1', 'Q2', 'Q3', 'Q4'], required: true },
    actual:         { type: Number, default: null },
    actualDate:     { type: Date, default: null },
    progressScore:  { type: Number, default: 0 },
    progressStatus: { type: String, enum: ['not_started', 'on_track', 'completed'], default: 'not_started' },
    managerComment: { type: String, trim: true },
    commentedAt:    { type: Date, default: null },
    commentedBy:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

// One check-in per goal per quarter
checkInSchema.index({ goalId: 1, quarter: 1 }, { unique: true });

module.exports = mongoose.model('CheckIn', checkInSchema);
