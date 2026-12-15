'use strict';

const { QueryTypes } = require('sequelize');
const { sequelize } = require('../models');

async function getTableColumns(tableName) {
  const qi = sequelize.getQueryInterface();
  try {
    return await qi.describeTable(tableName);
  } catch (_) {
    return {};
  }
}

function sixDigitCodeExpr(columnSql, idSql, dialect) {
  const isPg = dialect === 'postgres';
  const generatedCode = isPg
    ? `CAST(100000 + (MOD(CAST(${idSql} AS INTEGER), 900000)) AS TEXT)`
    : `CAST(100000 + (MOD(CAST(${idSql} AS UNSIGNED), 900000)) AS CHAR)`;

  if (!columnSql) {
    return generatedCode;
  }

  const trimmed = isPg
    ? `TRIM(CAST(${columnSql} AS TEXT))`
    : `TRIM(CAST(${columnSql} AS CHAR))`;

  const validSixDigit = isPg
    ? `${trimmed} ~ '^[1-9][0-9]{5}$'`
    : `${trimmed} REGEXP '^[1-9][0-9]{5}$'`;

  return `CASE WHEN ${validSixDigit} THEN ${trimmed} ELSE ${generatedCode} END`;
}

async function findFinishedGamePlayers(since) {
  const [sessionCols, playerCols, userCols] = await Promise.all([
    getTableColumns('sessions'),
    getTableColumns('session_players'),
    getTableColumns('users'),
  ]);

  if (!Object.keys(sessionCols).length || !Object.keys(playerCols).length || !Object.keys(userCols).length) {
    return [];
  }

  const dialect = sequelize.getDialect();
  const codeCol = sessionCols.session_code ? 's.session_code'
    : sessionCols.join_pin ? 's.join_pin'
    : sessionCols.code ? 's.code' : null;
  const sessionCodeExpr = sixDigitCodeExpr(codeCol, 's.session_id', dialect);

  const startedAtExpr = sessionCols.started_at
    ? 'COALESCE(s.started_at, s.created_at)'
    : sessionCols.created_at
      ? 's.created_at'
      : 'NULL';

  const endedAtExpr = sessionCols.ended_at
    ? 'COALESCE(s.ended_at, s.updated_at)'
    : sessionCols.finished_at
      ? 'COALESCE(s.finished_at, s.updated_at)'
      : sessionCols.updated_at
        ? 's.updated_at'
        : 'NOW()';

  const schoolIdExpr = userCols.school_id
    ? 'u.school_id'
    : dialect === 'postgres'
      ? 'CAST(u.user_id AS TEXT)'
      : 'CAST(u.user_id AS CHAR)';

  const nicknameExpr = playerCols.nickname
    ? 'COALESCE(sp.nickname, u.full_name)'
    : userCols.nickname
    ? 'COALESCE(u.nickname, u.full_name)'
    : userCols.full_name
      ? 'u.full_name'
      : 'u.email';

  const scoreExpr = playerCols.score
    ? 'COALESCE(sp.score, 0)'
    : '0';

  const completedExpr = playerCols.completed
    ? 'COALESCE(sp.completed, true)'
    : playerCols.status
      ? "CASE WHEN LOWER(sp.status) IN ('completed', 'finished', 'ended') THEN true ELSE false END"
      : 'true';

  const whereParts = [];
  const replacements = {};

  const finishedConditions = [];
  if (sessionCols.status) {
    finishedConditions.push("LOWER(s.status) IN ('closed', 'finished', 'ended', 'completed')");
  }
  if (sessionCols.ended_at) {
    finishedConditions.push('s.ended_at IS NOT NULL');
  }
  if (sessionCols.finished_at) {
    finishedConditions.push('s.finished_at IS NOT NULL');
  }

  if (finishedConditions.length > 0) {
    whereParts.push(`(${finishedConditions.join(' OR ')})`);
  }

  if (since instanceof Date && !Number.isNaN(since.getTime())) {
    whereParts.push(`${endedAtExpr} > :since`);
    replacements.since = since;
  }

  const whereClause = whereParts.length > 0 ? `WHERE ${whereParts.join(' AND ')}` : '';

  const sql = `
    SELECT
      ${sessionCodeExpr} AS session_code,
      ${startedAtExpr} AS started_at,
      ${endedAtExpr} AS ended_at,
      ${schoolIdExpr} AS school_id,
      ${nicknameExpr} AS nickname,
      ${scoreExpr} AS score,
      ${completedExpr} AS completed
    FROM session_players sp
    INNER JOIN sessions s ON s.session_id = sp.session_id
    INNER JOIN users u ON u.user_id = sp.user_id
    ${whereClause}
    ORDER BY ${endedAtExpr} ASC, sp.player_id ASC
  `;

  return sequelize.query(sql, {
    replacements,
    type: QueryTypes.SELECT,
  });
}

module.exports = { findFinishedGamePlayers };