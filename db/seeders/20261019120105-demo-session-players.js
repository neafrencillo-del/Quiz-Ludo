'use strict';

module.exports = {
  async up(queryInterface) {
    const db = queryInterface.sequelize;
    const [[existing]] = await db.query(
      "SELECT session_id FROM sessions WHERE join_pin = '418263' LIMIT 1;"
    );
    if (existing) return;

    const [[host]] = await db.query("SELECT user_id FROM users WHERE school_id = '2099-0001';");
    const [[questionSet]] = await db.query(
      "SELECT set_id FROM question_sets WHERE title = 'Library Orientation Basics' LIMIT 1;"
    );
    const [players] = await db.query(
      "SELECT user_id, school_id FROM users WHERE school_id IN ('2099-0101', '2099-0102', '2099-0103', '2099-0104') ORDER BY school_id;"
    );
    if (!host || !questionSet || players.length !== 4) {
      throw new Error('Demo users and the Library Orientation Basics set must exist before the sample session.');
    }

    await queryInterface.bulkInsert('sessions', [{
      user_id: host.user_id,
      set_id: questionSet.set_id,
      join_pin: '418263',
      status: 'closed',
      started_at: new Date('2026-10-09T01:00:00Z'),
      ended_at: new Date('2026-10-09T01:12:00Z'),
      created_at: new Date('2026-10-09T01:00:00Z'),
      updated_at: new Date('2026-10-09T01:12:00Z'),
    }]);

    const [[session]] = await db.query("SELECT session_id FROM sessions WHERE join_pin = '418263';");
    const colors = ['red', 'blue', 'green', 'yellow'];
    const scores = [100, 100, 70, 20];
    await queryInterface.bulkInsert('session_players', players.map((player, index) => ({
      session_id: session.session_id,
      user_id: player.user_id,
      color: colors[index],
      nickname: `Player ${index + 1}`,
      score: scores[index],
      status: index === 3 ? 'LEFT_EARLY' : 'COMPLETED',
      joined_at: new Date('2026-10-09T01:00:00Z'),
    })));
  },

  async down(queryInterface) {
    const [[session]] = await queryInterface.sequelize.query(
      "SELECT session_id FROM sessions WHERE join_pin = '418263' LIMIT 1;"
    );
    if (session) {
      await queryInterface.bulkDelete('session_players', { session_id: session.session_id }, {});
      await queryInterface.bulkDelete('sessions', { session_id: session.session_id }, {});
    }
  },
};
