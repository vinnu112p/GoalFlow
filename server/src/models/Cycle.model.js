const mongoose = require('mongoose');

const cycleSchema = new mongoose.Schema(
  {
    year:             { type: Number, required: true },
    name:             { type: String, trim: true }, // e.g. "FY 2024-25"
    goalSettingOpen:  { type: Date, required: true },
    goalSettingClose: { type: Date, required: true },
    quarters: [
      {
        name:   { type: String, enum: ['Q1', 'Q2', 'Q3', 'Q4'], required: true },
        opens:  { type: Date, required: true },
        closes: { type: Date, required: true },
      },
    ],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Cycle', cycleSchema);
