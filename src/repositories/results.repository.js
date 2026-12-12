'use strict';

const { QueryTypes } = require('sequelize');
const { sequelize } = require('../models');

async function findFinishedGamePlayers(since) {
  const sinceFilter = since ? 'AND s.ended_at > :since' : '';
  const sql = `
    SELECT 
      s.join_pin AS session_code,
      s.started_at, 
      s.ended_at,
      u.school_id, 
      COALESCE(p.nickname, u.full_name) AS nickname,
      COALESCE(p.score, 0) AS score,
      (UPPER(p.status) = 'COMPLETED') AS completed
    FROM sessions s
    JOIN session_players p ON p.session_id = s.session_id
    JOIN users u ON u.user_id = p.user_id
    WHERE LOWER(s.status) = 'closed'
      AND s.join_pin IS NOT NULL
      ${sinceFilter}
    ORDER BY s.ended_at ASC, s.session_id ASC, p.color ASC;
  `;

  return sequelize.query(sql, {
    type: QueryTypes.SELECT,
    replacements: since ? { since } : {},
  });
}

module.exports = {
  findFinishedGamePlayers,
};