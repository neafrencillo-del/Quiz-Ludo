const questionSetRepository = require('../repositories/question-set.repository');
const { forbidden, notFound } = require('../errors/app-error');

function ensureOwner(questionSet, user) {
  if (user.role !== 'ADMIN' && questionSet.host_id !== user.user_id) {
    throw forbidden('You may only manage question sets that you own.');
  }
}

async function list(user) {
  return questionSetRepository.list(user.role === 'ADMIN' ? undefined : user.user_id);
}

async function get(setId, user) {
  const questionSet = await questionSetRepository.findById(setId);
  if (!questionSet) throw notFound('QUESTION_SET_NOT_FOUND', 'The question set does not exist.');
  ensureOwner(questionSet, user);
  return questionSet;
}

async function create(values, user) {
  return questionSetRepository.create({ ...values, host_id: user.user_id });
}

async function update(setId, values, user) {
  const questionSet = await get(setId, user);
  return questionSetRepository.update(questionSet, values);
}

async function remove(setId, user) {
  const questionSet = await get(setId, user);
  await questionSetRepository.remove(questionSet);
}

module.exports = { list, get, create, update, remove };
