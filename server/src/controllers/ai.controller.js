const groqService = require('../services/groq.service');
const Goal = require('../models/Goal.model');
const Cycle = require('../models/Cycle.model');
const User = require('../models/User.model');
const { success, error } = require('../utils/apiResponse');

// POST /api/v1/ai/score
const scoreGoal = async (req, res) => {
  try {
    const { title, description, target, uom, targetDate } = req.body;
    if (!title) {
      return error(res, 'Title is required for scoring', 400);
    }

    try {
      const evaluation = await groqService.scoreGoalSMART({ title, description, target, uom, targetDate });
      return success(res, evaluation, 'Goal scored successfully');
    } catch (groqErr) {
      console.warn('[AI Scorer Warning] Groq failed, applying fallback:', groqErr.message);
      
      // Fallback scoring logic
      const specific = title.split(' ').length >= 5 ? 8 : 5;
      const measurable = (target !== undefined && target !== null && target !== '') ? 9 : 4;
      const achievable = 7;
      const relevant = thrustArea ? 8 : 6;
      const timeBound = targetDate ? 9 : 4;
      const overallScore = Math.round((specific + measurable + achievable + relevant + timeBound) / 5);

      const fallback = {
        scores: { specific, measurable, achievable, relevant: 7, timeBound },
        overallScore,
        tip: 'Add a quantitative target value or specify a clear delivery timeline to raise your measurable score.',
        rewriteSuggestion: `${title} with ${target !== undefined && target !== null ? target : 'defined'} targets by end of cycle`
      };
      return success(res, fallback, 'Goal scored successfully (Fallback mode)');
    }
  } catch (err) {
    return error(res, err.message, 500);
  }
};

// GET /api/v1/ai/team-summary/:cycleId
const getTeamSummary = async (req, res) => {
  try {
    const { cycleId } = req.params;
    
    const [cycle, teamData] = await Promise.all([
      Cycle.findById(cycleId),
      // Find all employees managed by this user (or if admin, all employees)
      User.find(
        req.user.role === 'admin' 
          ? { role: 'employee', isActive: true } 
          : { managerId: req.user._id, role: 'employee', isActive: true }
      )
    ]);

    if (!cycle) {
      return error(res, 'Active cycle not found', 404);
    }

    const employeeIds = teamData.map(e => e._id);
    const goals = await Goal.find({ cycleId, employeeId: { $in: employeeIds }, status: 'approved' });

    // Format goals for prompt
    const goalsWithNames = goals.map(g => {
      const emp = teamData.find(e => e._id.toString() === g.employeeId.toString());
      // Get progress from latest achievement if available
      let progress = 0;
      let isBlocked = false;
      let blockerReason = '';
      if (g.achievements && g.achievements.length > 0) {
        // Sort achievements to find the latest
        const sorted = [...g.achievements].sort((a, b) => {
          const order = { Q4: 4, Q3: 3, Q2: 2, Q1: 1 };
          return (order[b.quarter] || 0) - (order[a.quarter] || 0);
        });
        progress = sorted[0].progressScore || 0;
        isBlocked = !!sorted[0].isBlocked;
        blockerReason = sorted[0].blockerReason || '';
      }
      return {
        employeeName: emp ? emp.name : 'Unknown Employee',
        title: g.title,
        progress,
        status: g.status,
        isBlocked,
        blockerReason
      };
    });

    try {
      const summary = await groqService.generateTeamSummary({ goals: goalsWithNames, cycle });
      return success(res, summary, 'Team summary generated successfully');
    } catch (groqErr) {
      console.warn('[AI Summary Warning] Groq failed, applying fallback:', groqErr.message);

      // Fallback briefing calculation
      let onTrack = 0;
      let atRisk = 0;
      let blocked = 0;
      goalsWithNames.forEach(g => {
        if (g.isBlocked) blocked++;
        else if (g.progress >= 70) onTrack++;
        else atRisk++;
      });

      const fallback = {
        headline: `Active review of ${goalsWithNames.length} goals in ${cycle.name} cycle.`,
        onTrackCount: onTrack,
        atRiskCount: atRisk,
        blockedCount: blocked,
        insights: [
          `Your team has defined and approved ${goalsWithNames.length} active goals.`,
          blocked > 0 ? `${blocked} goals are currently flagged with active blockers needing support.` : 'No critical blocker flags are active right now.',
          'Overall completion rate is moderate, with several goals approaching target values.'
        ],
        recommendedActions: [
          blocked > 0 ? 'Convene a sync with employee(s) reporting blocker logs.' : 'Schedule routine check-ins to lock final deliverables.',
          'Review check-in trends and complete outstanding comments.'
        ]
      };
      return success(res, fallback, 'Team summary generated (Fallback mode)');
    }
  } catch (err) {
    return error(res, err.message, 500);
  }
};

// POST /api/v1/ai/blocker-resolution
const getBlockerResolution = async (req, res) => {
  try {
    const { goalTitle, blockerReason } = req.body;
    if (!goalTitle || !blockerReason) {
      return error(res, 'Goal title and blocker reason are required', 400);
    }

    try {
      const resolution = await groqService.suggestBlockerResolution({ goalTitle, blockerReason });
      return success(res, resolution, 'Blocker resolution suggested successfully');
    } catch (groqErr) {
      console.warn('[AI Blocker Warning] Groq failed, applying fallback:', groqErr.message);

      const fallback = {
        suggestions: [
          {
            strategy: 'Stakeholder Alignment Meeting',
            action: 'Organize a brief 15-minute alignment call with the relevant project leads to resolve the block.'
          },
          {
            strategy: 'Escalate to Manager',
            action: 'Draft a short, bulleted status update details explaining the timeline risk to help unblock resources.'
          },
          {
            strategy: 'Alternative Path Workaround',
            action: 'Identify if any subset of deliverables or technical pathways can continue while this blocker is being resolved.'
          }
        ]
      };
      return success(res, fallback, 'Blocker resolution suggested (Fallback mode)');
    }
  } catch (err) {
    return error(res, err.message, 500);
  }
};

module.exports = {
  scoreGoal,
  getTeamSummary,
  getBlockerResolution,
};
