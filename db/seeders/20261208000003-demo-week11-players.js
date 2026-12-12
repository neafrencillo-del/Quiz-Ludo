'use strict';

module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.query(`
      INSERT INTO users (school_id, full_name, email, role, created_at)
      VALUES
        ('2099-0101', 'Demo Player One', 'week11.player1@example.test', 'PLAYER', NOW()),
        ('2099-0102', 'Demo Player Two', 'week11.player2@example.test', 'PLAYER', NOW()),
        ('2099-0103', 'Demo Player Three', 'week11.player3@example.test', 'PLAYER', NOW()),
        ('2099-0104', 'Demo Player Four', 'week11.player4@example.test', 'PLAYER', NOW())
      ON CONFLICT DO NOTHING;
    `);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('users', {
      school_id: ['2099-0101', '2099-0102', '2099-0103', '2099-0104'],
    }, {});
  },
};
