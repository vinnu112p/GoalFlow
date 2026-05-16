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

module.exports = { suggestGoals };
