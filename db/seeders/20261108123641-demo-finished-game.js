'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const now = new Date();
    const endedAt = new Date(now.getTime() - 10 * 60 * 1000);
    const startedAt = new Date(now.getTime() - 25 * 60 * 1000);

    // Check if the `sessions` table has optional columns before including them
    const sessionTable = await queryInterface.describeTable('sessions');
    const finishedSession = {
      session_id: 99,
      status: 'CLOSED',
      created_at: startedAt,
      updated_at: endedAt,
    };
    if (sessionTable.started_at) finishedSession.started_at = startedAt;
    if (sessionTable.ended_at) finishedSession.ended_at = endedAt;

    await queryInterface.bulkInsert('sessions', [finishedSession], {
      ignoreDuplicates: true,
    });

    const playerTable = await queryInterface.describeTable('session_players');
    const colors = ['red', 'blue', 'green'];
    const players = [1, 2, 3].map((userId, index) => {
      const row = {
        player_id: 990 + index + 1,
        session_id: 99,
        user_id: userId,
        color: colors[index],
        joined_at: startedAt,
      };
      if (playerTable.created_at) row.created_at = startedAt;
      if (playerTable.updated_at) row.updated_at = endedAt;
      if (playerTable.completed) row.completed = true;
      if (playerTable.finished_at) row.finished_at = endedAt;
      if (playerTable.score) row.score = 1500 - index * 250;
      return row;
    });

    await queryInterface.bulkInsert('session_players', players, {
      ignoreDuplicates: true,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete(
      'session_players',
      { player_id: { [Sequelize.Op.in]: [991, 992, 993] } },
      {}
    );
    await queryInterface.bulkDelete(
      'sessions',
      { session_id: 99 },
      {}
    );
  },
};