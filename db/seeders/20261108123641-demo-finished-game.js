'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const now = new Date();
    const startedAt = new Date(now.getTime() - 20 * 60 * 1000);
    const endedAt = new Date(now.getTime() - 5 * 60 * 1000);

    const sessionCols = await queryInterface.describeTable('sessions');
    const finishedSession = {
      session_id: 99,
      user_id: 1,
      status: 'closed',
      created_at: startedAt,
      updated_at: endedAt,
    };
    if (sessionCols.ended_at) finishedSession.ended_at = endedAt;
    if (sessionCols.finished_at) finishedSession.finished_at = endedAt;

    await queryInterface.bulkInsert('sessions', [finishedSession], {
      ignoreDuplicates: true,
    });

    const playerCols = await queryInterface.describeTable('session_players');
    const colors = ['blue', 'green', 'yellow'];
    const players = [1, 2, 3].map((userId, idx) => {
      const row = {
        player_id: 991 + idx,
        session_id: 99,
        user_id: userId,
        color: colors[idx],
        joined_at: startedAt,
      };
      if (playerCols.nickname) row.nickname = ['Ben', 'Ana', 'Cara'][idx];
      if (playerCols.status) row.status = 'completed';
      if (playerCols.completed) row.completed = true;
      if (playerCols.finished_at) row.finished_at = endedAt;
      if (playerCols.score) row.score = 1200 - idx * 200;
      if (playerCols.created_at) row.created_at = startedAt;
      if (playerCols.updated_at) row.updated_at = endedAt;
      return row;
    });

    await queryInterface.bulkInsert('session_players', players, {
      ignoreDuplicates: true,
    });
  },

  async down(queryInterface, Sequelize) {
    const { Op } = Sequelize;
    await queryInterface.bulkDelete(
      'session_players',
      { player_id: { [Op.in]: [991, 992, 993] } },
      {}
    );
    await queryInterface.bulkDelete(
      'sessions',
      { session_id: 99 },
      {}
    );
  },
};