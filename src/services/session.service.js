const models = require('../models');
const sessionRepository = require('../repositories/session.repository');
const questionSetRepository = require('../repositories/question-set.repository');
const { notFound, forbidden, conflict } = require('../errors/app-error');

function randomCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

async function findOrFail(code) {
  const session = await sessionRepository.findByCode(code);
  if (!session) throw notFound('SESSION_NOT_FOUND', `No session found with code ${code}.`);
  return session;
}

async function getQuestionCountForSet(setId) {
  // Adjust if you have a questionRepository.countBySetId(setId) method
  if (models.Question) {
    return models.Question.count({ where: { set_id: setId } });
  }
  return Infinity;
}

async function create(setId, user) {
  const questionSet = await questionSetRepository.findById(setId);
  if (!questionSet) throw notFound('QUESTION_SET_NOT_FOUND', `No question set has the id ${setId}.`);

  const mayUse = questionSet.host_id === user.user_id || questionSet.is_public || user.role === 'ADMIN';
  if (!mayUse) throw forbidden('This question set belongs to another host.');

  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      return await sessionRepository.create({
        set_id: questionSet.set_id,
        host_id: user.user_id,
        join_pin: randomCode(),
        status: 'LOBBY',
      });
    } catch (error) {
      if (error.name !== 'SequelizeUniqueConstraintError') throw error;
    }
  }
  throw new Error('Could not generate a unique join code after 5 attempts.');
}

async function get(code) {
  return findOrFail(code);
}

const NEXT_STATUS = {
  LOBBY: ['RUNNING', 'CLOSED'],
  RUNNING: ['CLOSED'],
  CLOSED: [],
};

async function changeStatus(code, patch, user) {
  const { status, current_position: nextPosition } =
    typeof patch === 'string' ? { status: patch, current_position: undefined } : patch;

  const session = await findOrFail(code);
  if (session.host_id !== user.user_id && user.role !== 'ADMIN') {
    throw forbidden('This game belongs to another host.');
  }

  const changes = {};

  if (status !== undefined && status !== session.status) {
    const allowedNext = NEXT_STATUS[session.status] || [];
    if (!allowedNext.includes(status)) {
      throw conflict('INVALID_STATUS_CHANGE', `A ${session.status} game cannot become ${status}.`);
    }

    changes.status = status;
    if (status === 'RUNNING') {
      const now = new Date();
      changes.started_at = session.started_at ?? now;
      changes.current_position = 1;
      changes.question_started_at = now;
    }
    if (status === 'CLOSED') {
      changes.ended_at = new Date();
    }
  }

  if (nextPosition !== undefined) {
    const targetStatus = changes.status ?? session.status;
    if (targetStatus !== 'RUNNING') {
      throw conflict('GAME_NOT_RUNNING', 'Cannot advance question position when game is not RUNNING.');
    }

    const currentPos = changes.current_position ?? session.current_position ?? 1;
    if (Number(nextPosition) !== Number(currentPos) + 1) {
      throw conflict(
        'NOT_NEXT_QUESTION',
        `Expected next question position ${Number(currentPos) + 1}, received ${nextPosition}.`
      );
    }

    const totalQuestions = await getQuestionCountForSet(session.set_id);
    if (Number(nextPosition) > totalQuestions) {
      throw conflict('NO_MORE_QUESTIONS', 'There are no more questions in this set.');
    }

    changes.current_position = Number(nextPosition);
    changes.question_started_at = new Date();
  }

  if (Object.keys(changes).length === 0) {
    return session;
  }

  return sessionRepository.update(session, changes);
}

module.exports = { findOrFail, create, get, changeStatus };