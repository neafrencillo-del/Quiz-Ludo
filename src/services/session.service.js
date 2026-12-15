const sessionRepository = require('../repositories/session.repository');
const questionSetRepository = require('../repositories/question-set.repository');
const questionRepository = require('../repositories/question.repository');
const { notFound, forbidden, conflict } = require('../errors/app-error');

function randomCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

async function findOrFail(code) {
  const session = await sessionRepository.findByCode(code);
  if (!session) throw notFound('SESSION_NOT_FOUND', `No session found with code ${code}.`);
  return session;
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

function assertHost(session, user) {
  if (session.host_id !== user.user_id && user.role !== 'ADMIN') {
    throw forbidden('This game belongs to another host.');
  }
}

// Starts the game: question 1 opens now.
async function start(session) {
  const total = await questionRepository.countBySet(session.set_id);
  if (total === 0) throw conflict('QUESTION_SET_EMPTY', 'This question set has no questions yet.');
  const now = new Date();
  return sessionRepository.update(session, {
    status: 'RUNNING', started_at: now, current_position: 1, question_started_at: now,
  });
}

// Closes the game and decides who completed it (answered every question).
async function close(session) {
  const total = await questionRepository.countBySet(session.set_id);
  return sessionRepository.transaction(async (t) => {
    const closed = await sessionRepository.update(session, { status: 'CLOSED', ended_at: new Date() }, { transaction: t });
    await sessionRepository.markCompleted(session.session_id, total, t);
    return closed;
  });
}

// Moves to the next question, and ONLY the next one.
async function nextQuestion(session, position) {
  if (session.status !== 'RUNNING') {
    throw conflict('SESSION_NOT_RUNNING', 'The game must be running to change the question.');
  }
  const total = await questionRepository.countBySet(session.set_id);
  if (session.current_position >= total) {
    throw conflict('NO_MORE_QUESTIONS', 'This was the last question. Close the game.');
  }
  if (position !== session.current_position + 1) {
    throw conflict('NOT_NEXT_QUESTION', `The next question is ${session.current_position + 1}, not ${position}.`);
  }
  return sessionRepository.update(session, { current_position: position, question_started_at: new Date() });
}

// PATCH accepts a new status, a new current_position, or both.
async function change(code, { status, current_position: position }, user) {
  let session = await findOrFail(code);
  assertHost(session, user);

  if (status) {
    if (!NEXT_STATUS[session.status].includes(status)) {
      throw conflict('INVALID_STATUS_CHANGE', `A ${session.status} game cannot become ${status}.`);
    }
    session = status === 'RUNNING' ? await start(session) : await close(session);
  }
  if (position !== undefined) {
    session = await nextQuestion(session, position);
  }
  return session;
}

module.exports = { findOrFail, create, get, change };
