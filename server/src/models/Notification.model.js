const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: [
        'GOAL_SUBMITTED',     // Manager ← Employee submits
        'GOAL_APPROVED',      // Employee ← Manager approves
        'GOAL_RETURNED',      // Employee ← Manager returns
        'GOAL_UNLOCKED',      // Employee ← Manager unlocks
        'CHECKIN_REMINDER',   // Employee ← Cron job
        'COMMENT_ADDED',      // Goal owner ← New comment
        'BLOCKER_FLAGGED',    // Manager ← Employee flags blocker
        'CYCLE_OPENING',      // All ← Admin opens cycle
        'CYCLE_CLOSING',      // All ← Cycle closing soon
        'CERTIFICATE_READY',  // Employee ← Eligible for cert
      ],
      required: true,
    },
    title: { type: String, required: true },
    body: { type: String },
    link: { type: String },   // Frontend route to navigate to on click
    read: { type: Boolean, default: false },
    readAt: Date,
    metadata: mongoose.Schema.Types.Mixed,
  },
  { timestamps: true }
);

// Index for fast query of unread notifications
notificationSchema.index({ recipient: 1, read: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
