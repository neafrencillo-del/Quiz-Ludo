const { QuestionSet } = require('../models');

function list(hostId) {
  return QuestionSet.findAll({
    where: hostId === undefined ? undefined : { host_id: hostId },
    order: [['set_id', 'ASC']],
  });
}

function findById(setId) {
  return QuestionSet.findByPk(setId);
}

function create(values) {
  return QuestionSet.create(values);
}

function update(questionSet, values) {
  return questionSet.update(values);
}

function remove(questionSet) {
  return questionSet.destroy();
}

module.exports = { list, findById, create, update, remove };
