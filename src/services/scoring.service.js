function pointsFor(question, isCorrect, elapsedMs) {
  const base = Number(question.base_points ?? question.points ?? 1000);
  const limitSec = Number(question.time_limit_sec ?? question.time_limit ?? 20);
  const limitMs = limitSec * 1000;

  if (!isCorrect) return 0;
  if (elapsedMs < 0) return base;
  if (elapsedMs > limitMs) return 0;

  const raw = base * (1 - elapsedMs / (2 * limitMs));
  return Math.max(0, Math.round(raw));
}

module.exports = { pointsFor };
