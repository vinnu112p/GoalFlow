const Notification = require('../models/Notification.model');
const { success, error } = require('../utils/apiResponse');

// GET /api/v1/notifications
const getNotifications = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const [notifications, total] = await Promise.all([
      Notification.find({ recipient: req.user._id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Notification.countDocuments({ recipient: req.user._id }),
    ]);

    const unreadCount = await Notification.countDocuments({ recipient: req.user._id, read: false });

    return res.status(200).json({
      success: true,
      message: 'Notifications fetched',
      data: {
        notifications,
        unreadCount,
      },
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return error(res, err.message, 500);
  }
};

// GET /api/v1/notifications/unread-count
const getUnreadCount = async (req, res) => {
  try {
    const count = await Notification.countDocuments({ recipient: req.user._id, read: false });
    return success(res, { unreadCount: count }, 'Unread count fetched');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

// PATCH /api/v1/notifications/:id/read
const markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, recipient: req.user._id },
      { read: true, readAt: new Date() },
      { new: true }
    );

    if (!notification) {
      return error(res, 'Notification not found', 404);
    }

    return success(res, notification, 'Notification marked as read');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

// PATCH /api/v1/notifications/read-all
const markAllAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { recipient: req.user._id, read: false },
      { read: true, readAt: new Date() }
    );

    return success(res, null, 'All notifications marked as read');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

module.exports = {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
};
