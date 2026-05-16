const mongoose = require('mongoose');

const sharedGoalSchema = new mongoose.Schema(
  {
    pushedBy:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    cycleId:        { type: mongoose.Schema.Types.ObjectId, ref: 'Cycle', required: true },
    thrustArea:     { type: String, required: true, trim: true },
    title:          { type: String, required: true, trim: true },
    description:    { type: String, trim: true },
    uom:            { type: String, enum: ['numeric_min', 'numeric_max', 'timeline', 'zero'] },
    target:         { type: Number, default: null },
    primaryOwnerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    recipients:     [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    // Achievements logged by primaryOwner only — recipients read from here
    achievements: [
      {
        quarter:       { type: String, enum: ['Q1', 'Q2', 'Q3', 'Q4'] },
        actual:        { type: Number, default: null },
        actualDate:    { type: Date, default: null },
        progressScore: { type: Number, default: 0 },
        _id: false,
      },
    ],
    pushedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SharedGoal', sharedGoalSchema);
