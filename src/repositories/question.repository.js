const { Op } = require('sequelize');
const { Question } = require('../models');

function findAndCountBySet(setId, { limit, offset }) {
  return Question.findAndCountAll({
    where: { set_id: setId },
    order: [['position', 'ASC'], ['question_id', 'ASC']],
    limit,
    offset,
  });
}

function findInSet(questionId, setId) {
  return Question.findOne({ where: { question_id: questionId, set_id: setId } });
}

async function maxPosition(setId, transaction) {
  const max = await Question.max('position', { where: { set_id: setId }, transaction });
  return Number(max) || 0;
}

function create(data, transaction) {
  return Question.create(data, { transaction });
}

function update(question, changes) {
  return question.update(changes);
}

function remove(question, transaction) {
  return question.destroy({ transaction });
}

// After a delete, the questions behind it move up one place.
function shiftDown(setId, position, transaction) {
  return Question.decrement('position', {
    by: 1,
    where: { set_id: setId, position: { [Op.gt]: position } },
    transaction,
  });
}

module.exports = { findAndCountBySet, findInSet, maxPosition, create, update, remove, shiftDown };