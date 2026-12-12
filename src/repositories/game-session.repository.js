const { Op } = require('sequelize');
const { sequelize, GameSession, Player } = require('../models');

function withTransaction(callback) {
  return sequelize.transaction(callback);
}

function lockById(sessionId, transaction) {
  return GameSession.findByPk(sessionId, { transaction, lock: transaction.LOCK.UPDATE });
}

function findById(sessionId) {
  return GameSession.findByPk(sessionId);
}

function findByJoinPin(joinPin, options = {}) {
  return GameSession.findOne({ where: { join_pin: joinPin }, ...options });
}

function list(userId) {
  return GameSession.findAll({
    where: userId === undefined ? undefined : { user_id: userId },
    order: [['session_id', 'DESC']],
  });
}

function create(values) {
  return GameSession.create(values);
}

function update(session, values, transaction) {
  return session.update(values, { transaction });
}

function countPlayers(sessionId, transaction) {
  return Player.count({ where: { session_id: sessionId }, transaction });
}

function findPlayers(sessionId) {
  return Player.findAll({ where: { session_id: sessionId }, order: [['color', 'ASC']] });
}

function findPlayerInSession(userId, sessionId, transaction) {
  return Player.findOne({ where: { user_id: userId, session_id: sessionId }, transaction });
}

function findActivePlayersForUser(userId, transaction) {
  return Player.findAll({
    where: { user_id: userId },
    include: [{
      association: 'session',
      attributes: ['session_id', 'status'],
      where: { status: { [Op.notIn]: ['closed', 'CLOSED'] } },
      required: true,
    }],
    transaction,
    lock: transaction.LOCK.UPDATE,
  });
}

function findColors(sessionId, transaction) {
  return Player.findAll({
    attributes: ['color'],
    where: { session_id: sessionId },
    transaction,
    lock: transaction.LOCK.UPDATE,
  });
}

function createPlayer(values, transaction) {
  return Player.create(values, { transaction });
}

module.exports = {
  withTransaction,
  lockById,
  findById,
  findByJoinPin,
  list,
  create,
  update,
  countPlayers,
  findPlayers,
  findPlayerInSession,
  findActivePlayersForUser,
  findColors,
  createPlayer,
};
