const axios = require('axios');

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

/**
 * Suggest 3 goal titles using Groq's free LLM.
 */
const suggestGoals = async ({ department, thrustArea }) => {
  if (!process.env.GROQ_API_KEY) {
    throw new Error('GROQ_API_KEY not configured');
  }

  const response = await axios.post(
    GROQ_API_URL,
    {
      model: 'llama-3.1-8b-instant',
      messages: [
        {
          role: 'system',
          content:
            'You are an HR goal-setting assistant. Respond only with a JSON array of 3 goal title strings. No explanation, no markdown, just the raw JSON array.',
        },
        {
          role: 'user',
          content: `Suggest 3 professional, measurable, and actionable goal titles for a ${department} department employee focused on the thrust area: "${thrustArea}". Return only a JSON array like: ["Goal 1", "Goal 2", "Goal 3"]`,
        },
      ],
      temperature: 0.7,
      max_tokens: 200,
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      },
    }
  );

  const raw = response.data.choices[0].message.content.trim();
  // Strip markdown code fences if present
  const cleaned = raw.replace(/```json?/g, '').replace(/```/g, '').trim();
  return JSON.parse(cleaned);
};

/**
 * Score goal according to SMART criteria.
 */
const scoreGoalSMART = async ({ title, description, target, uom, targetDate }) => {
  if (!process.env.GROQ_API_KEY) {
    throw new Error('GROQ_API_KEY not configured');
  }

  const prompt = `You are an OKR expert evaluating employee goals for SMART criteria.

Goal Title: "${title}"
Description: "${description || 'Not provided'}"
Target Value: ${target !== undefined && target !== null ? target : 'None'}
Unit of Measure: ${uom}
Target Date: ${targetDate || 'None'}

Score this goal from 1-10 on each SMART criterion (Specific, Measurable, Achievable, Relevant, Time-bound) and provide ONE specific improvement tip, plus a rewritten goal title suggestion that would score 9+ overall.
Return ONLY valid JSON in this exact format:
{
  "scores": {
    "specific": <1-10>,
    "measurable": <1-10>,
    "achievable": <1-10>,
    "relevant": <1-10>,
    "timeBound": <1-10>
  },
  "overallScore": <1-10>,
  "tip": "<one specific, actionable improvement tip under 20 words>",
  "rewriteSuggestion": "<rewritten goal title that scores 9+>"
}`;

  const response = await axios.post(
    GROQ_API_URL,
    {
      model: 'llama-3.1-8b-instant',
      messages: [
        { role: 'system', content: 'You are an HR analytics assistant. You must respond only with a raw, valid JSON object. No explanation, no markdown.' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.3,
      max_tokens: 350
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      }
    }
  );

  const raw = response.data.choices[0].message.content.trim();
  const cleaned = raw.replace(/```json?/g, '').replace(/```/g, '').trim();
  return JSON.parse(cleaned);
};

/**
 * Generate a manager team performance summary.
 */
const generateTeamSummary = async ({ goals, cycle }) => {
  if (!process.env.GROQ_API_KEY) {
    throw new Error('GROQ_API_KEY not configured');
  }

  const statsBlock = goals.map(g =>
    `- Employee: ${g.employeeName || 'Team Member'}, Goal: "${g.title}", Progress: ${g.progress}%, Status: ${g.status}, Blocked: ${g.isBlocked ? 'Yes (' + g.blockerReason + ')' : 'No'}`
  ).join('\n');

  const prompt = `You are a performance analytics assistant for managers.
Cycle Name: "${cycle.name}" (ends ${cycle.endDate})
Team Goal Progress Data:
${statsBlock}

Analyze the team's goals and progress. Provide a summary briefing containing a headline, statistics (onTrackCount, atRiskCount, blockedCount), three bulleted insights, and two suggested recommended actions.
Return ONLY valid JSON in this exact format:
{
  "headline": "<one sentence executive summary under 20 words>",
  "onTrackCount": <number of goals/employees on track (progress >= 70%)>,
  "atRiskCount": <number of goals/employees at risk (progress < 70% and not blocked)>,
  "blockedCount": <number of blocked goals/employees>,
  "insights": [
    "<insight 1>",
    "<insight 2>",
    "<insight 3>"
  ],
  "recommendedActions": [
    "<recommended action 1>",
    "<recommended action 2>"
  ]
}`;

  const response = await axios.post(
    GROQ_API_URL,
    {
      model: 'llama-3.1-8b-instant',
      messages: [
        { role: 'system', content: 'You are a performance advisor. You must respond only with a raw, valid JSON object. No explanation, no markdown.' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.4,
      max_tokens: 500
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      }
    }
  );

  const raw = response.data.choices[0].message.content.trim();
  const cleaned = raw.replace(/```json?/g, '').replace(/```/g, '').trim();
  return JSON.parse(cleaned);
};

/**
 * Suggest blocker resolution strategies.
 */
const suggestBlockerResolution = async ({ goalTitle, blockerReason }) => {
  if (!process.env.GROQ_API_KEY) {
    throw new Error('GROQ_API_KEY not configured');
  }

  const prompt = `An employee has flagged a blocker on their work goal.
Goal: "${goalTitle}"
Blocker Reason: "${blockerReason}"

Suggest 3 practical, actionable resolution strategies/next-steps.
Return ONLY valid JSON in this exact format:
{
  "suggestions": [
    { "strategy": "<strategy title>", "action": "<specific actionable next step under 30 words>" },
    { "strategy": "<strategy title>", "action": "<specific actionable next step under 30 words>" },
    { "strategy": "<strategy title>", "action": "<specific actionable next step under 30 words>" }
  ]
}`;

  const response = await axios.post(
    GROQ_API_URL,
    {
      model: 'llama-3.1-8b-instant',
      messages: [
        { role: 'system', content: 'You are an organizational productivity coach. You must respond only with a raw, valid JSON object. No explanation, no markdown.' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.4,
      max_tokens: 400
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      }
    }
  );

  const raw = response.data.choices[0].message.content.trim();
  const cleaned = raw.replace(/```json?/g, '').replace(/```/g, '').trim();
  return JSON.parse(cleaned);
};

module.exports = {
  suggestGoals,
  scoreGoalSMART,
  generateTeamSummary,
  suggestBlockerResolution,
};
