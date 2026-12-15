const { sequelize, GameSession } = require('../models');

function findByCode(code) {
  return GameSession.findOne({ where: { join_pin: code } });
}

function findById(id) {
  return GameSession.findByPk(id);
}

function create(data) {
  return GameSession.create(data);
}

function update(session, changes, options = {}) {
  return session.update(changes, options);
}

// When a game closes: a player "completed" it when they answered EVERY question of the set.
function markCompleted(sessionId, questionCount, transaction) {
  return sequelize.query(
    `UPDATE session_players sp
        SET completed = (:questionCount > 0
                         AND (SELECT COUNT(*) FROM answers a WHERE a.player_id = sp.player_id) >= :questionCount)
      WHERE sp.session_id = :sessionId`,
    { replacements: { sessionId, questionCount }, transaction }
  );
}

function transaction(work) {
  return sequelize.transaction(work);
}

module.exports = { findByCode, findById, create, update, markCompleted, transaction };
