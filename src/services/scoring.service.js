// The scoring rule, as a pure function (no database, no HTTP), so it can be unit-tested.
//   points = round(base * (1 - elapsed / (2 * limit)))      correct and in time
//   points = 0                                              wrong, or later than the limit
// Example: base 1000, limit 20 s, correct after 10 s  ->  750.
function pointsFor(question, isCorrect, elapsedMs) {
  if (!isCorrect) return 0;
  const limitMs = question.time_limit_seconds * 1000;
  const elapsed = Math.max(0, elapsedMs);
  if (elapsed > limitMs) return 0;
  return Math.round(question.base_points * (1 - elapsed / (2 * limitMs)));
}

// Ties share a rank: 1, 2, 2, 4. "rows" must already be sorted by score, best first.
function rankRows(rows) {
  let rank = 0;
  let previous = null;
  return rows.map((row, index) => {
    if (row.score !== previous) rank = index + 1;
    previous = row.score;
    return { rank, ...row };
  });
}

module.exports = { pointsFor, rankRows };
