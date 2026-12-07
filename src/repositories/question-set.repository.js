const { QuestionSet, Question, Session } = require('../models');

const WITH_QUESTIONS = {
  include: [{ model: Question, as: 'questions' }],
  order: [[{ model: Question, as: 'questions' }, 'position', 'ASC']],
};

// One query for the page of rows and one for the total.
function findAndCountAll({ where, order, limit, offset }) {
  return QuestionSet.findAndCountAll({ where, order, limit, offset });
}

// withQuestions loads the set and all its questions in a single query (no N+1).
function findById(id, { withQuestions = false } = {}) {
  return QuestionSet.findByPk(id, withQuestions ? WITH_QUESTIONS : {});
}

// Locks the row until the transaction ends, so two writers cannot give the same position.
function lockById(id, transaction) {
  return QuestionSet.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE });
}

async function isUsedByGame(id) {
  return (await Session.count({ where: { question_set_id: id } })) > 0;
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

module.exports = { findAndCountAll, findById, lockById, isUsedByGame, create, update, remove };