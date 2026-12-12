'use strict';

module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.query(`
      INSERT INTO users (school_id, full_name, email, role, created_at)
      VALUES
        ('2099-0001', 'Demo Host', 'host@example.test', 'HOST', NOW()),
        ('2099-0099', 'Second Demo Host', 'host2@example.test', 'HOST', NOW()),
        ('2099-0101', 'Demo Player One', 'player1@example.test', 'PLAYER', NOW()),
        ('2099-0102', 'Demo Player Two', 'player2@example.test', 'PLAYER', NOW()),
        ('2099-0103', 'Demo Player Three', 'player3@example.test', 'PLAYER', NOW()),
        ('2099-0104', 'Demo Player Four', 'player4@example.test', 'PLAYER', NOW())
      ON CONFLICT DO NOTHING;
    `);
    await queryInterface.sequelize.query(`
      INSERT INTO hosts (user_id, created_at)
      SELECT user_id, NOW()
        FROM users
       WHERE role = 'HOST'
         AND NOT EXISTS (
           SELECT 1 FROM hosts existing WHERE existing.user_id = users.user_id
         )
      ON CONFLICT (user_id) DO NOTHING;
    `);
  },

  async down(queryInterface) {
    await queryInterface.sequelize.query(`
      DELETE FROM hosts
       WHERE user_id IN (
         SELECT user_id FROM users
          WHERE school_id IN ('2099-0001', '2099-0099', '2099-0101', '2099-0102', '2099-0103', '2099-0104')
       );
    `);
    await queryInterface.bulkDelete('users', {
      school_id: ['2099-0001', '2099-0099', '2099-0101', '2099-0102', '2099-0103', '2099-0104'],
    }, {});
  },
};
