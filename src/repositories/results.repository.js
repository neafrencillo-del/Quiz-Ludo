'use strict';

const { sequelize } = require('../models');

// One row per player of every finished (CLOSED) game. `since` is a Date or null:
// when given, only games that ended after it are returned.
async function findFinishedGamePlayers(since) {
  const sql = `
    SELECT
      s.code AS session_code,
      s.started_at,
      s.ended_at,
      u.school_id,
      p.nickname,
      p.score,
      p.completed
    FROM sessions s
    JOIN session_players p ON p.session_id = s.session_id
    JOIN users u ON u.user_id = p.user_id
    WHERE s.status = 'CLOSED'
      AND s.ended_at IS NOT NULL
      AND (CAST(:since AS timestamptz) IS NULL OR s.ended_at > CAST(:since AS timestamptz))
    ORDER BY s.ended_at ASC, p.player_id ASC
  `;

  return sequelize.query(sql, {
    type: sequelize.QueryTypes.SELECT,
    replacements: { since: since ? since.toISOString() : null },
  });
}

module.exports = { findFinishedGamePlayers };