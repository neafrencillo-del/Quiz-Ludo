'use strict';

const bcrypt = require('bcryptjs');

// The next free ID for a table: the highest one in use, plus 1.
async function nextId(db, table, column) {
  const [[row]] = await db.query(`SELECT COALESCE(MAX(${column}), 0) + 1 AS id FROM ${table}`);
  return Number(row.id);
}

// Moves the automatic counter of a table past the highest ID, so the app's own inserts
// (a new game in M3, for example) never collide with seeded rows.
async function syncCounter(db, table, column) {
  const [[row]] = await db.query(`SELECT pg_get_serial_sequence('${table}', '${column}') AS seq`);
  if (!row.seq) return;
  await db.query(`SELECT setval('${row.seq}', (SELECT COALESCE(MAX(${column}), 1) FROM ${table}), true)`);
}

/** One finished game with three players who completed it (check line F). */
module.exports = {
  async up(queryInterface) {
    const db = queryInterface.sequelize;
    const hash = await bcrypt.hash('QuizLudo123!', 10);
    const now = new Date();

    const [[host]] = await db.query("SELECT user_id FROM users WHERE school_id = 'HOST-001'");
    const [[set]] = await db.query('SELECT set_id FROM question_sets ORDER BY set_id LIMIT 1');

    // Three players
    let userId = await nextId(db, 'users', 'user_id');
    const people = [
      { school_id: '2099-0101', full_name: 'Demo Player One', email: 'player101@quizludo.test' },
      { school_id: '2099-0102', full_name: 'Demo Player Two', email: 'player102@quizludo.test' },
      { school_id: '2099-0103', full_name: 'Demo Player Three', email: 'player103@quizludo.test' },
    ];
    const userRows = people.map((p) => ({
      user_id: userId++, ...p, role: 'PLAYER', password_hash: hash, created_at: now,
    }));
    await queryInterface.bulkInsert('users', userRows);

    // One finished game
    const sessionId = await nextId(db, 'sessions', 'session_id');
    await queryInterface.bulkInsert('sessions', [{
      session_id: sessionId,
      user_id: host.user_id,
      status: 'CLOSED',
      code: '482915',
      question_set_id: set.set_id,
      started_at: new Date(now.getTime() - 20 * 60 * 1000),
      ended_at: new Date(now.getTime() - 10 * 60 * 1000),
      created_at: now,
      updated_at: now,
    }]);

    // Three seats, all completed. Ana and Ben tie on 750, so they share rank 1 and Cara is 3.
    let playerId = await nextId(db, 'session_players', 'player_id');
    const seats = [
      { nickname: 'Ana', color: 'Red', score: 750 },
      { nickname: 'Ben', color: 'Green', score: 750 },
      { nickname: 'Cara', color: 'Yellow', score: 400 },
    ];
    await queryInterface.bulkInsert('session_players', seats.map((seat, i) => ({
      player_id: playerId++,
      session_id: sessionId,
      user_id: userRows[i].user_id,
      color: seat.color,
      nickname: seat.nickname,
      score: seat.score,
      completed: true,
      joined_at: now,
    })));

    await syncCounter(db, 'users', 'user_id');
    await syncCounter(db, 'sessions', 'session_id');
    await syncCounter(db, 'session_players', 'player_id');
  },

  async down(queryInterface) {
    const db = queryInterface.sequelize;
    await db.query("DELETE FROM sessions WHERE code = '482915'");
    await db.query("DELETE FROM users WHERE school_id IN ('2099-0101','2099-0102','2099-0103')");
  },
};