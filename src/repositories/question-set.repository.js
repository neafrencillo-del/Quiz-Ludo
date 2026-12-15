const { Op } = require('sequelize');
const { QuestionSet, Question, Choice, GameSession } = require('../models');
const { toOffset } = require('../utils/paginate');

// One page of question sets. "hostId" limits the list to one host (null = everyone's).
// "sort" and "order" were checked against an allow-list by the validator, so they are safe to use here.
function findPage({ hostId = null, q, sort = 'set_id', order = 'asc', page, limit }) {
  const where = {};
  if (hostId) where.host_id = hostId;
  if (q) where.title = { [Op.iLike]: `%${q}%` };   // q is bound as a parameter by Sequelize
  return QuestionSet.findAndCountAll({
    where,
    order: [[sort, order.toUpperCase()], ['set_id', 'ASC']],
    ...toOffset({ page, limit }),
  });
}

function findById(id) {
  return QuestionSet.findByPk(id);
}

// One query: the set, its questions and their choices (no N+1).
function findByIdWithQuestions(id) {
  return QuestionSet.findByPk(id, {
    include: [{ model: Question, as: 'questions', include: [{ model: Choice, as: 'choices' }] }],
    order: [
      [{ model: Question, as: 'questions' }, 'position', 'ASC'],
      [{ model: Question, as: 'questions' }, { model: Choice, as: 'choices' }, 'position', 'ASC'],
    ],
  });
}

function create(data) {
  return QuestionSet.create(data);
}

function update(questionSet, changes) {
  return questionSet.update(changes);
}

function remove(questionSet) {
  return questionSet.destroy();
}

// A set that a game was ever created from is frozen.
async function isUsedByGame(setId) {
  return (await GameSession.count({ where: { set_id: setId } })) > 0;
}

module.exports = { findPage, findById, findByIdWithQuestions, create, update, remove, isUsedByGame };
