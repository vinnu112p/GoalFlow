const Goal = require('../models/Goal.model');
const Cycle = require('../models/Cycle.model');
const AuditLog = require('../models/AuditLog.model');
const User = require('../models/User.model');
const { getEffectiveBlockingStatus } = require('../services/goalDependency.service');

// ─── GET /api/v1/analytics/cycle-history/:employeeId ─────────────────────────
const getCycleHistory = async (req, res) => {
  try {
    const { employeeId } = req.params;
    
    // Authorization: User can view their own, managers can view team, admins see all
    const targetUser = await User.findById(employeeId);
    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    const isSelf = req.user._id.toString() === employeeId;
    const isManager = req.user.role === 'manager' && targetUser.managerId && targetUser.managerId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    
    if (!isSelf && !isManager && !isAdmin) {
      return res.status(403).json({ success: false, message: "Unauthorized to view this user's analytics" });
    }

    // Find all goals for the employee, populating cycle info
    const goals = await Goal.find({ employeeId }).populate('cycleId');

    // Group goals by cycleId
    const cycleMap = {};
    for (const goal of goals) {
      if (!goal.cycleId) continue;
      const cycleId = goal.cycleId._id.toString();
      if (!cycleMap[cycleId]) {
        cycleMap[cycleId] = {
          cycleId: goal.cycleId._id,
          cycleName: goal.cycleId.name || `FY ${goal.cycleId.year}`,
          year: goal.cycleId.year,
          goals: []
        };
      }
      cycleMap[cycleId].goals.push(goal);
    }

    // Map each cycle to comparison stats
    const cycleHistory = Object.values(cycleMap).map(item => {
      const cycleGoals = item.goals;
      const goalsTotal = cycleGoals.length;
      
      let goalsCompleted = 0;
      let totalLatestScore = 0;

      for (const g of cycleGoals) {
        // Find latest progress score
        let latestScore = 0;
        if (g.achievements && g.achievements.length > 0) {
          const sorted = [...g.achievements].sort((a, b) => {
            const order = { Q4: 4, Q3: 3, Q2: 2, Q1: 1 };
            return (order[b.quarter] || 0) - (order[a.quarter] || 0);
          });
          latestScore = sorted[0]?.progressScore ?? 0;
        }
        totalLatestScore += latestScore;
        if (latestScore >= 100) {
          goalsCompleted++;
        }
      }

      const avgScore = goalsTotal > 0 ? Math.round(totalLatestScore / goalsTotal) : 0;

      return {
        cycleId: item.cycleId,
        cycleName: item.cycleName,
        year: item.year,
        avgScore,
        goalsCompleted,
        goalsTotal
      };
    });

    // Sort chronologically by cycle year/name
    cycleHistory.sort((a, b) => a.year - b.year || a.cycleName.localeCompare(b.cycleName));

    res.json({
      success: true,
      data: cycleHistory,
      message: 'Cycle history analytics fetched successfully'
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── GET /api/v1/analytics/checkin-activity/:employeeId ───────────────────────
const getCheckinActivity = async (req, res) => {
  try {
    const { employeeId } = req.params;

    // Authorization: User can view their own, managers can view team, admins see all
    const targetUser = await User.findById(employeeId);
    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    const isSelf = req.user._id.toString() === employeeId;
    const isManager = req.user.role === 'manager' && targetUser.managerId && targetUser.managerId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    
    if (!isSelf && !isManager && !isAdmin) {
      return res.status(403).json({ success: false, message: "Unauthorized to view this user's analytics" });
    }

    const oneYearAgo = new Date();
    oneYearAgo.setDate(oneYearAgo.getDate() - 365);

    // Fetch audit logs for this user in the last year
    // Actions: CHECKIN_LOGGED, BLOCKER_FLAGGED, GOAL_BLOCKED, GOAL_UNBLOCKED, COMMENT_ADDED
    const logs = await AuditLog.find({
      'actor.userId': employeeId,
      action: { $in: ['CHECKIN_LOGGED', 'BLOCKER_FLAGGED', 'GOAL_BLOCKED', 'GOAL_UNBLOCKED', 'COMMENT_ADDED'] },
      createdAt: { $gte: oneYearAgo }
    }).select('createdAt');

    // Group logs by date (YYYY-MM-DD)
    const dateCounts = {};
    for (const log of logs) {
      const dateStr = log.createdAt.toISOString().split('T')[0];
      dateCounts[dateStr] = (dateCounts[dateStr] || 0) + 1;
    }

    // Convert to array
    const activity = Object.entries(dateCounts).map(([date, count]) => ({
      date,
      count
    }));

    res.json({
      success: true,
      data: activity,
      message: 'Check-in activity fetched successfully'
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── GET /api/v1/analytics/at-risk/:cycleId ──────────────────────────────────
const getAtRiskEmployees = async (req, res) => {
  try {
    const { cycleId } = req.params;
    
    const cycle = await Cycle.findById(cycleId);
    if (!cycle) {
      return res.status(404).json({ success: false, message: 'Cycle not found' });
    }

    // Authorization: Only managers and admins
    if (req.user.role !== 'manager' && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized to view prediction metrics' });
    }

    // Calculate cycle start and end dates based on quarters
    const startDates = cycle.quarters.map(q => new Date(q.opens));
    const endDates = cycle.quarters.map(q => new Date(q.closes));
    const cycleStart = new Date(Math.min(...startDates));
    const cycleEnd = new Date(Math.max(...endDates));
    
    const totalDays = Math.max(1, Math.floor((cycleEnd - cycleStart) / (1000 * 60 * 60 * 24)));
    const elapsedDays = Math.floor((new Date() - cycleStart) / (1000 * 60 * 60 * 24));
    
    // progressFraction represents the fraction of time elapsed in the cycle
    const progressFraction = Math.max(0.01, Math.min(elapsedDays / totalDays, 1));

    // Find all employees
    let userFilter = { role: 'employee', isActive: true };
    if (req.user.role === 'manager') {
      userFilter.managerId = req.user._id;
    }
    const employees = await User.find(userFilter);

    // Fetch approved goals for these employees in this cycle
    const employeeIds = employees.map(emp => emp._id);
    const goals = await Goal.find({
      cycleId,
      employeeId: { $in: employeeIds },
      status: 'approved'
    }).populate('dependsOn', '_id title');

    // Create a map of all cycle goals for effective blocking status calculation
    const allCycleGoals = await Goal.find({ cycleId });
    const goalMap = new Map(allCycleGoals.map(g => [g._id.toString(), g]));

    // Group goals by employeeId
    const employeeGoalsMap = {};
    for (const goal of goals) {
      const empId = goal.employeeId.toString();
      if (!employeeGoalsMap[empId]) {
        employeeGoalsMap[empId] = [];
      }
      employeeGoalsMap[empId].push(goal);
    }

    const results = [];

    for (const employee of employees) {
      const empId = employee._id.toString();
      const empGoals = employeeGoalsMap[empId] || [];

      if (empGoals.length === 0) continue;

      let projectedScore = 0;
      let blockedGoalsCount = 0;
      const goalDetails = [];

      for (const goal of empGoals) {
        // Calculate latest score
        let latestScore = 0;
        if (goal.achievements && goal.achievements.length > 0) {
          const sorted = [...goal.achievements].sort((a, b) => {
            const order = { Q4: 4, Q3: 3, Q2: 2, Q1: 1 };
            return (order[b.quarter] || 0) - (order[a.quarter] || 0);
          });
          latestScore = sorted[0]?.progressScore ?? 0;
        }

        // Projected progress is: actual progress / time elapsed fraction, capped at 100%
        const projectedProgress = Math.min(Math.round(latestScore / progressFraction), 100);
        projectedScore += (projectedProgress / 100) * goal.weightage;

        // Calculate dynamic blocking status
        const blockingStatus = getEffectiveBlockingStatus(goal._id.toString(), goalMap);
        const isBlocked = blockingStatus.state !== 'healthy';
        if (isBlocked) {
          blockedGoalsCount++;
        }

        goalDetails.push({
          goalId: goal._id,
          title: goal.title,
          weightage: goal.weightage,
          currentProgress: latestScore,
          projectedProgress,
          blockingStatus
        });
      }

      projectedScore = Math.round(projectedScore);
      const isAtRisk = projectedScore < 60;
      const isBlocked = blockedGoalsCount > 0;

      if (isAtRisk || isBlocked) {
        results.push({
          employee: {
            _id: employee._id,
            name: employee.name,
            department: employee.department
          },
          projectedScore,
          isAtRisk,
          isBlocked,
          blockedGoalsCount,
          totalGoals: empGoals.length,
          goals: goalDetails
        });
      }
    }

    // Sort by projectedScore ascending (lowest projected score first)
    results.sort((a, b) => a.projectedScore - b.projectedScore);

    res.json({
      success: true,
      data: results,
      message: 'At-risk and blocked employee predictions calculated successfully'
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getCycleHistory,
  getCheckinActivity,
  getAtRiskEmployees
};
