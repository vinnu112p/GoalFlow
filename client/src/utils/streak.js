const QUARTER_ORDER = ['Q1', 'Q2', 'Q3', 'Q4'];

// goals = array of Goal objects with achievements array
export const computeStreak = (goals) => {
  if (!goals || goals.length === 0) return 0;

  let maxStreak = 0;
  let currentStreak = 0;

  for (const quarter of QUARTER_ORDER) {
    const scores = goals
      .map((g) => g.achievements?.find((a) => a.quarter === quarter)?.progressScore)
      .filter((s) => s !== undefined && s !== null);

    if (scores.length === 0) {
      currentStreak = 0;
      continue;
    }

    const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;

    if (avgScore >= 90) {
      currentStreak++;
      maxStreak = Math.max(maxStreak, currentStreak);
    } else {
      currentStreak = 0;
    }
  }

  return maxStreak;
};

export default computeStreak;
