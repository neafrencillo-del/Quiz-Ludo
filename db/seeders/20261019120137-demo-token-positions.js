'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.query(`
      INSERT INTO token_positions (player_id, position, updated_at)
      SELECT p.player_id, 0, NOW()
        FROM session_players p
        JOIN sessions s ON s.session_id = p.session_id
       WHERE s.join_pin = '418263'
         AND NOT EXISTS (
           SELECT 1 FROM token_positions t WHERE t.player_id = p.player_id
         );
    `);
  },

  async down(queryInterface) {
    await queryInterface.sequelize.query(`
      DELETE FROM token_positions
       WHERE player_id IN (
         SELECT p.player_id
           FROM session_players p
           JOIN sessions s ON s.session_id = p.session_id
          WHERE s.join_pin = '418263'
       );
    `);
  }
};
