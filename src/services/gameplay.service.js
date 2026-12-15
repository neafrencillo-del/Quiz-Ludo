// Playing a game: the current question, answers, the leaderboard.
// The SERVER decides time and score: an answer carries only question_id and choice_id.
const sessionService = require('./session.service');
const sessionRepository = require('../repositories/session.repository');
const questionRepository = require('../repositories/question.repository');
const playerRepository = require('../repositories/player.repository');
const answerRepository = require('../repositories/answer.repository');
const { pointsFor, rankRows } = require('./scoring.service');
const { forbidden, conflict, badRequest } = require('../errors/app-error');

function assertRunning(session) {
  if (session.status !== 'RUNNING') {
    throw conflict('SESSION_NOT_RUNNING', 'This game is not running.');
  }
}

async function currentQuestion(session) {
  const question = await questionRepository.findByPosition(session.set_id, session.current_position);
  if (!question) throw conflict('NO_CURRENT_QUESTION', 'This game has no open question.');
  return question;
}

// The question the game is on. NEVER sends is_correct.
async function getCurrentQuestion(code, user) {
  const session = await sessionService.findOrFail(code);
  const seat = await playerRepository.findSeat(session.session_id, user.user_id);
  const isHost = session.host_id === user.user_id || user.role === 'ADMIN';
  if (!seat && !isHost) throw forbidden('Only players and the host of this game can see its questions.');
  assertRunning(session);

  const question = await currentQuestion(session);
  const total = await questionRepository.countBySet(session.set_id);
  return { session, question, total };
}

async function submitAnswer(code, { question_id: questionId, choice_id: choiceId }, user) {
  const session = await sessionService.findOrFail(code);

  // The checks run in this order, so every refusal has one clear reason.
  assertRunning(session);                                                         // 409
  const seat = await playerRepository.findSeat(session.session_id, user.user_id);
  if (!seat) throw forbidden('You have no seat in this game.');                   // 403
  const question = await currentQuestion(session);
  if (question.question_id !== questionId) {                                      // 409
    throw conflict('NOT_CURRENT_QUESTION', 'That is not the question the game is on now.');
  }
  const choice = question.choices.find((c) => c.choice_id === choiceId);
  if (!choice) throw badRequest('CHOICE_NOT_IN_QUESTION', 'That choice does not belong to this question.'); // 400

  // The server measures the time. Nothing the client sends can change it.
  const elapsedMs = Date.now() - new Date(session.question_started_at).getTime();
  const points = pointsFor(question, choice.is_correct, elapsedMs);

  // The answer and the points are saved together or not at all.
  // A second answer to the same question breaks UNIQUE (player_id, question_id) -> 409 (constraint-map).
  const score = await sessionRepository.transaction(async (t) => {
    await answerRepository.create({
      player_id: seat.player_id,
      question_id: question.question_id,
      choice_id: choice.choice_id,
      is_correct: choice.is_correct,
      elapsed_ms: elapsedMs,
      points_awarded: points,
    }, t);
    if (points > 0) await playerRepository.addScore(seat, points, t);
    await seat.reload({ transaction: t });
    return seat.score;
  });

  return { correct: choice.is_correct, points, elapsed_ms: elapsedMs, score };
}

async function leaderboard(code, limit) {
  const session = await sessionService.findOrFail(code);
  const rows = await playerRepository.leaderboard(session.session_id, limit);
  return rankRows(rows.map((r) => ({ player_id: r.player_id, nickname: r.nickname, score: Number(r.score) }))).slice(0, limit);
}

module.exports = { getCurrentQuestion, submitAnswer, leaderboard };
