// The questions (and their choices) inside a question set.
const questionRepository = require('../repositories/question.repository');
const questionSetService = require('./question-set.service');
const { badRequest, notFound } = require('../errors/app-error');

// Rule: a question has 2 to 4 choices and EXACTLY ONE of them is correct.
// (The database refuses a second correct choice too; this gives a friendly 400 first.)
function assertOneCorrect(choices) {
  if (!Array.isArray(choices) || choices.length < 2 || choices.length > 4) {
    throw badRequest('INVALID_CHOICES', 'A question needs 2 to 4 choices.');
  }
  const correct = choices.filter((choice) => choice.is_correct === true).length;
  if (correct !== 1) {
    throw badRequest('EXACTLY_ONE_CORRECT', `A question needs exactly one correct choice, but ${correct} were marked correct.`);
  }
}

async function listForSet(setId, query, user) {
  const { owner } = await questionSetService.get(setId, user);
  const result = await questionRepository.findPageBySet(setId, query);
  return { ...result, owner };
}

async function create(setId, data, choices, user) {
  const questionSet = await questionSetService.findOrFail(setId);
  await questionSetService.assertEditable(questionSet, user);   // owner only (403), not in use (409)
  assertOneCorrect(choices);
  return questionRepository.createWithChoices(setId, data, choices);
}

async function findInSetOrFail(setId, questionId) {
  const question = await questionRepository.findInSet(setId, questionId);
  if (!question) throw notFound('QUESTION_NOT_FOUND', `Question set ${setId} has no question ${questionId}.`);
  return question;
}

async function update(setId, questionId, changes, choices, user) {
  const questionSet = await questionSetService.findOrFail(setId);
  await questionSetService.assertEditable(questionSet, user);
  const question = await findInSetOrFail(setId, questionId);
  if (choices) assertOneCorrect(choices);
  return questionRepository.updateWithChoices(question, changes, choices);
}

async function remove(setId, questionId, user) {
  const questionSet = await questionSetService.findOrFail(setId);
  await questionSetService.assertEditable(questionSet, user);
  const question = await findInSetOrFail(setId, questionId);
  await questionRepository.removeAndRenumber(question);
}

module.exports = { assertOneCorrect, listForSet, create, update, remove };
