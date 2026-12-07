const { sequelize, Question, Choice, SessionPlayer, Answer, User } = require('../models');
const { findOrFail } = require('./session.service');
const { pointsFor } = require('./scoring.service');
const { conflict, forbidden, badRequest, notFound } = require('../errors/app-error');

async function getQuestionAtPosition(setId, position) {
  if (!Question) {
    throw notFound('QUESTION_MODEL_MISSING', 'Question model is not registered in src/models.');
  }

  const include = Choice ? [{ model: Choice, as: 'choices' }] : [];
  try {
    return await Question.findOne({
      where: { set_id: setId, position },
      include,
    });
  } catch (_) {
    // Fallback if position column is named order_index or question_order
    return Question.findOne({
      where: { set_id: setId },
      order: [['question_id', 'ASC']],
      offset: Math.max(0, Number(position) - 1),
      include,
    });
  }
}

async function getChoicesForQuestion(question) {
  if (Array.isArray(question.choices) && question.choices.length > 0) {
    return question.choices;
  }
  if (Array.isArray(question.Choices) && question.Choices.length > 0) {
    return question.Choices;
  }
  if (Choice) {
    const qId = question.question_id ?? question.id;
    return Choice.findAll({ where: { question_id: qId } });
  }
  return [];
}

async function getCurrentQuestion(code) {
  const session = await findOrFail(code);
  if (session.status !== 'RUNNING') {
    throw conflict('GAME_NOT_RUNNING', 'The game is not currently running.');
  }

  const question = await getQuestionAtPosition(session.set_id, session.current_position);
  if (!question) {
    throw notFound('QUESTION_NOT_FOUND', 'No question found for the current position.');
  }

  const rawChoices = await getChoicesForQuestion(question);
  const choices = rawChoices.map((choice) => ({
    id: choice.choice_id ?? choice.id,
    text: choice.text ?? choice.choice_text ?? choice.label,
  }));

  return {
    position: session.current_position,
    question_started_at: session.question_started_at,
    question: {
      id: question.question_id ?? question.id,
      prompt: question.prompt ?? question.question_text,
      time_limit_sec: question.time_limit_sec ?? question.time_limit ?? 20,
      base_points: question.base_points ?? question.points ?? 1000,
      choices,
    },
  };
}

async function submitAnswer(code, user, { question_id, choice_id }) {
  const session = await findOrFail(code);

  // 1. Game must be RUNNING -> 409
  if (session.status !== 'RUNNING') {
    throw conflict('GAME_NOT_RUNNING', 'Answers can only be submitted while the game is RUNNING.');
  }

  // 2. Caller must be seated in the session -> 403
  if (!SessionPlayer) {
    throw forbidden('NOT_SEATED', 'SessionPlayer model is not available.');
  }
  const player = await SessionPlayer.findOne({
    where: { session_id: session.session_id, user_id: user.user_id },
  });
  if (!player) {
    throw forbidden('NOT_SEATED', 'You are not an active player in this session.');
  }

  // 3. Question must match current question -> 409
  const currentQuestion = await getQuestionAtPosition(session.set_id, session.current_position);
  const currentQuestionId = currentQuestion?.question_id ?? currentQuestion?.id;
  if (!currentQuestion || Number(question_id) !== Number(currentQuestionId)) {
    throw conflict('NOT_CURRENT_QUESTION', 'That question is not the active question.');
  }

  // 4. Choice must belong to that question -> 400
  const choices = await getChoicesForQuestion(currentQuestion);
  const choice = choices.find((c) => Number(c.choice_id ?? c.id) === Number(choice_id));
  if (!choice) {
    throw badRequest('INVALID_CHOICE', 'Selected choice does not belong to the current question.');
  }

  const startedAtMs = session.question_started_at
    ? new Date(session.question_started_at).getTime()
    : Date.now();
  const elapsedMs = Math.max(0, Date.now() - startedAtMs);
  const isCorrect = Boolean(choice.is_correct);
  const earnedPoints = pointsFor(currentQuestion, isCorrect, elapsedMs);

  // 5. Save answer + increment score inside one transaction (duplicate -> 409)
  try {
    return await sequelize.transaction(async (t) => {
      const playerId = player.session_player_id ?? player.player_id ?? player.id;

      let answer = null;
      if (Answer) {
        answer = await Answer.create(
          {
            session_id: session.session_id,
            player_id: playerId,
            question_id: currentQuestionId,
            choice_id: choice.choice_id ?? choice.id,
            is_correct: isCorrect,
            elapsed_ms: elapsedMs,
            points_awarded: earnedPoints,
          },
          { transaction: t }
        );
      }

      const scoreField = player.score !== undefined ? 'score' : 'points';
      await player.increment(scoreField, { by: earnedPoints, transaction: t });

      return {
        answer,
        points_awarded: earnedPoints,
        is_correct: isCorrect,
        elapsed_ms: elapsedMs,
      };
    });
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      throw conflict('ALREADY_ANSWERED', 'You have already submitted an answer for this question.');
    }
    throw err;
  }
}

function rankPlayers(players) {
  const sorted = [...players].sort(
    (a, b) => Number(b.score ?? b.points ?? 0) - Number(a.score ?? a.points ?? 0)
  );

  let rank = 0;
  let prevScore = null;

  return sorted.map((player, index) => {
    const score = Number(player.score ?? player.points ?? 0);
    if (index === 0 || score !== prevScore) {
      rank = index + 1;
      prevScore = score;
    }

    return {
      rank,
      player_id: player.session_player_id ?? player.player_id ?? player.id,
      user_id: player.user_id,
      name: player.user?.full_name ?? player.full_name ?? player.nickname ?? `Player ${player.user_id}`,
      score,
    };
  });
}

async function getLeaderboard(code, { limit = 10 } = {}) {
  const session = await findOrFail(code);
  const include = User ? [{ model: User, as: 'user', attributes: ['user_id', 'full_name'] }] : [];
  const players = SessionPlayer
    ? await SessionPlayer.findAll({ where: { session_id: session.session_id }, include })
    : [];

  const ranked = rankPlayers(players);
  const safeLimit = Math.max(1, Number(limit) || 10);

  return {
    session_code: session.join_pin,
    status: session.status,
    leaderboard: ranked.slice(0, safeLimit),
  };
}

module.exports = {
  getCurrentQuestion,
  submitAnswer,
  getLeaderboard,
  rankPlayers,
};