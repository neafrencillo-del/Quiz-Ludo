const { QueryTypes } = require('sequelize');
const { sequelize, Player } = require('../models');

function findSeat(sessionId, userId) {
  return Player.findOne({ where: { session_id: sessionId, user_id: userId } });
}

function countBySession(sessionId) {
  return Player.count({ where: { session_id: sessionId } });
}

function create(data) {
  return Player.create(data);
}

function markSeen(player) {
  return player.update({ last_seen_at: new Date() });
}

function listBySession(sessionId) {
  return Player.findAll({
    where: { session_id: sessionId },
    attributes: ['player_id', 'nickname', 'score', 'color'],
    order: [['score', 'DESC'], ['player_id', 'ASC']],
  });
}

// Adds points inside the caller's transaction: two answers at once never lose points.
function addScore(player, points, transaction) {
  return player.increment('score', { by: points, transaction });
}

function leaderboard(sessionId, limit) {
  return sequelize.query(
    `SELECT sp.player_id, COALESCE(sp.nickname, u.full_name) AS nickname, sp.score
       FROM session_players sp JOIN users u ON u.user_id = sp.user_id
      WHERE sp.session_id = :sessionId
      ORDER BY sp.score DESC, nickname ASC, sp.player_id ASC`,
    { replacements: { sessionId, limit }, type: QueryTypes.SELECT }
  );
}

module.exports = { findSeat, countBySession, create, markSeen, listBySession, addScore, leaderboard };
