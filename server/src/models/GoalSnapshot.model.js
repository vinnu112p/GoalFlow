const mongoose = require('mongoose');

const goalSnapshotSchema = new mongoose.Schema({
  goalId:      { type: mongoose.Schema.Types.ObjectId, ref: 'Goal', required: true },
  version:     { type: Number, required: true },
  snapshotAt:  { type: Date, default: Date.now },
  triggeredBy: { type: String },
  data: {
    thrustArea:  String,
    title:       String,
    description: String,
    uom:         String,
    target:      Number,
    targetDate:  Date,
    weightage:   Number,
  },
});

module.exports = mongoose.model('GoalSnapshot', goalSnapshotSchema);
