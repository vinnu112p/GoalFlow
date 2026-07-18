const mongoose = require('mongoose');

const templateGoalSchema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true },
  description: { type: String, trim: true, default: '' },
  uom:         { type: String, enum: ['numeric_min', 'numeric_max', 'timeline', 'zero'], required: true },
  target:      { type: Number, default: null },
  weightage:   { type: Number, required: true, min: 10, max: 100 },
}, { _id: false });

const goalTemplateSchema = new mongoose.Schema(
  {
    name:       { type: String, required: true, trim: true },
    department: { type: String, trim: true, default: '' },
    role:       { type: String, enum: ['employee', 'manager', 'admin', ''], default: '' },
    goals:      [templateGoalSchema],
    createdBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isGlobal:   { type: Boolean, default: false },
    usageCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('GoalTemplate', goalTemplateSchema);
