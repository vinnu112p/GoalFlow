const AuditLog = require('../models/AuditLog.model');
const { success, error, paginated } = require('../utils/apiResponse');

// GET /api/v1/audit
const getAuditLogs = async (req, res) => {
  try {
    const { action, userId, targetType, targetId, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (action) filter.action = action;
    if (userId) filter['actor.userId'] = userId;
    if (targetType) filter['target.type'] = targetType;
    if (targetId) filter['target.id'] = targetId;

    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      AuditLog.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      AuditLog.countDocuments(filter),
    ]);

    return paginated(res, logs, total, page, limit);
  } catch (err) {
    return error(res, err.message, 500);
  }
};

// GET /api/v1/audit/goal/:goalId
const getGoalAuditTimeline = async (req, res) => {
  try {
    const { goalId } = req.params;
    const logs = await AuditLog.find({ 'target.id': goalId })
      .sort({ createdAt: -1 });

    return success(res, logs, 'Goal audit timeline fetched');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

module.exports = {
  getAuditLogs,
  getGoalAuditTimeline,
};
