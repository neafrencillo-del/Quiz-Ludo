const { Answer } = require('../models');

function create(data, transaction) {
  return Answer.create(data, { transaction });
}

function findOne(playerId, questionId) {
  return Answer.findOne({ where: { player_id: playerId, question_id: questionId } });
}

module.exports = { create, findOne };
