const mongoose = require('mongoose');

const goalCommentSchema = new mongoose.Schema({
  goalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Goal', required: true },
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  authorName: { type: String, required: true, trim: true },
  authorRole: { type: String, enum: ['employee', 'manager', 'admin'], required: true },
  message: { type: String, required: true, trim: true, maxlength: 500 },
}, { timestamps: true });

goalCommentSchema.index({ goalId: 1, createdAt: 1 });

module.exports = mongoose.model('GoalComment', goalCommentSchema);
