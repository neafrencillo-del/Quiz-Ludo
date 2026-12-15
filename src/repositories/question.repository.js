const { sequelize, Question, Choice } = require('../models');
const { toOffset } = require('../utils/paginate');

const withChoices = [{ model: Choice, as: 'choices' }];
const choiceOrder = [{ model: Choice, as: 'choices' }, 'position', 'ASC'];

function findPageBySet(setId, { page, limit }) {
  return Question.findAndCountAll({
    where: { set_id: setId },
    include: withChoices,
    distinct: true,
    order: [['position', 'ASC'], choiceOrder],
    ...toOffset({ page, limit }),
  });
}

function countBySet(setId, options = {}) {
  return Question.count({ where: { set_id: setId }, ...options });
}

function findInSet(setId, questionId) {
  return Question.findOne({
    where: { question_id: questionId, set_id: setId },
    include: withChoices,
    order: [choiceOrder],
  });
}

// The question at one position of a set, with its choices (used while a game is running).
function findByPosition(setId, position) {
  return Question.findOne({
    where: { set_id: setId, position },
    include: withChoices,
    order: [choiceOrder],
  });
}

function findAllBySet(setId) {
  return Question.findAll({ where: { set_id: setId }, order: [['position', 'ASC']] });
}

// A question and its choices are saved all-or-nothing.
function createWithChoices(setId, data, choices) {
  return sequelize.transaction(async (t) => {
    const position = ((await Question.max('position', { where: { set_id: setId }, transaction: t })) || 0) + 1;
    const question = await Question.create({ ...data, set_id: setId, position }, { transaction: t });
    await Choice.bulkCreate(
      choices.map((c, index) => ({ question_id: question.question_id, choice_text: c.choice_text, is_correct: c.is_correct, position: index + 1 })),
      { transaction: t }
    );
    return findInSetWithTransaction(setId, question.question_id, t);
  });
}

function findInSetWithTransaction(setId, questionId, transaction) {
  return Question.findOne({
    where: { question_id: questionId, set_id: setId },
    include: withChoices,
    order: [choiceOrder],
    transaction,
  });
}

// Changes the text/limits and, when "choices" is given, replaces all choices. All or nothing.
function updateWithChoices(question, changes, choices) {
  return sequelize.transaction(async (t) => {
    await question.update(changes, { transaction: t });
    if (choices) {
      await Choice.destroy({ where: { question_id: question.question_id }, transaction: t });
      await Choice.bulkCreate(
        choices.map((c, index) => ({ question_id: question.question_id, choice_text: c.choice_text, is_correct: c.is_correct, position: index + 1 })),
        { transaction: t }
      );
    }
    return findInSetWithTransaction(question.set_id, question.question_id, t);
  });
}

// Deletes the question, then numbers the rest 1, 2, 3 ... again.
function removeAndRenumber(question) {
  return sequelize.transaction(async (t) => {
    const setId = question.set_id;
    await question.destroy({ transaction: t });
    const rest = await Question.findAll({ where: { set_id: setId }, order: [['position', 'ASC']], transaction: t });
    for (let i = 0; i < rest.length; i += 1) {
      if (rest[i].position !== i + 1) await rest[i].update({ position: i + 1 }, { transaction: t });
    }
  });
}

module.exports = {
  findPageBySet, countBySet, findInSet, findByPosition, findAllBySet,
  createWithChoices, updateWithChoices, removeAndRenumber,
};
