const { sequelize } = require('../models');
const questionSetRepository = require('../repositories/question-set.repository');
const questionRepository = require('../repositories/question.repository');
const { toOffset } = require('../utils/paginate');
const { notFound, forbidden, conflict, badRequest } = require('../errors/app-error');

function isOwner(questionSet, user) {
  return questionSet.host_id === user.user_id || user.role === 'ADMIN';
}

// Order of the checks: 404 (no such set), 403 (not yours), 409 (set is frozen).
async function loadSet(setId, user, { write }) {
  const questionSet = await questionSetRepository.findById(setId);
  if (!questionSet) throw notFound('QUESTION_SET_NOT_FOUND', `No question set has the id ${setId}.`);

  const owner = isOwner(questionSet, user);
  if (write ? !owner : !owner && !questionSet.is_public) {
    throw forbidden('This question set belongs to another host.');
  }
  if (write && (await questionSetRepository.isUsedByGame(setId))) {
    throw conflict('QUESTION_SET_IN_USE', 'A game already uses this question set, so its questions are frozen.');
  }
  return questionSet;
}

// The correct letter must point to an option that really has text.
function checkAnswer(question) {
  const option = question[`option_${String(question.correct_answer).toLowerCase()}`];
  if (!option) {
    throw badRequest(
      'INVALID_CORRECT_ANSWER',
      `Option ${question.correct_answer} is empty, so it cannot be the correct answer.`
    );
  }
}

async function findOrFail(questionId, setId) {
  const question = await questionRepository.findInSet(questionId, setId);
  if (!question) throw notFound('QUESTION_NOT_FOUND', `Set ${setId} has no question ${questionId}.`);
  return question;
}

async function list(setId, user, { page = 1, limit = 10 } = {}) {
  await loadSet(setId, user, { write: false });
  const { limit: take, offset } = toOffset({ page, limit });
  return questionRepository.findAndCountBySet(setId, { limit: take, offset });
}

async function create(setId, data, user) {
  await loadSet(setId, user, { write: true });
  checkAnswer(data);

  // The server chooses the position. The set row is locked so two requests at the same
  // moment cannot get the same number, and the whole thing is saved all-or-nothing.
  return sequelize.transaction(async (t) => {
    await questionSetRepository.lockById(setId, t);
    const position = (await questionRepository.maxPosition(setId, t)) + 1;
    return questionRepository.create({ ...data, set_id: setId, position }, t);
  });
}

async function update(setId, questionId, changes, user) {
  await loadSet(setId, user, { write: true });
  const question = await findOrFail(questionId, setId);
  checkAnswer({ ...question.get({ plain: true }), ...changes });
  return questionRepository.update(question, changes);
}

async function remove(setId, questionId, user) {
  await loadSet(setId, user, { write: true });
  const question = await findOrFail(questionId, setId);

  await sequelize.transaction(async (t) => {
    await questionRepository.remove(question, t);
    if (question.position != null) await questionRepository.shiftDown(setId, question.position, t);
  });
}

module.exports = { list, create, update, remove };