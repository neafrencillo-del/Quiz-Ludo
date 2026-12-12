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
       WHERE school_id IN ('2099-0001', '2099-0099') AND role = 'HOST'
         AND NOT EXISTS (
           SELECT 1 FROM hosts existing WHERE existing.user_id = users.user_id
         )
      ON CONFLICT (user_id) DO NOTHING;
    `);

    const [[host]] = await queryInterface.sequelize.query(
      "SELECT user_id FROM users WHERE school_id = '2099-0001';"
    );
    const [[existingSet]] = await queryInterface.sequelize.query(
      "SELECT set_id FROM question_sets WHERE title = 'Week 11 API Demo Questions' LIMIT 1;"
    );
    if (!existingSet) {
      await queryInterface.bulkInsert('question_sets', [{
        host_id: host.user_id,
        title: 'Week 11 API Demo Questions',
        subject: 'Demo quiz',
        is_public: true,
        created_at: new Date(),
      }]);
    }

    const [[questionSet]] = await queryInterface.sequelize.query(
      "SELECT set_id FROM question_sets WHERE title = 'Week 11 API Demo Questions' LIMIT 1;"
    );
    const [[existingQuestion]] = await queryInterface.sequelize.query(
      'SELECT question_id FROM questions WHERE set_id = :setId LIMIT 1;',
      { replacements: { setId: questionSet.set_id } }
    );
    if (!existingQuestion) {
      await queryInterface.bulkInsert('questions', [{
        set_id: questionSet.set_id,
        question_text: 'Which service is available at the campus library?',
        option_a: 'Research assistance',
        option_b: 'Vehicle registration',
        option_c: 'Sports equipment rental',
        option_d: 'None of the above',
        correct_answer: 'A',
        created_at: new Date(),
      }]);
    }
  },

  async down(queryInterface) {
    await queryInterface.sequelize.query(`
      DELETE FROM hosts
       WHERE user_id IN (
         SELECT user_id FROM users
          WHERE school_id IN ('2099-0001', '2099-0099')
       );
    `);
    const [[questionSet]] = await queryInterface.sequelize.query(
       "SELECT set_id FROM question_sets WHERE title = 'Week 11 API Demo Questions' LIMIT 1;"
    );
    if (questionSet) {
       await queryInterface.bulkDelete('questions', { set_id: questionSet.set_id }, {});
       await queryInterface.bulkDelete('question_sets', { set_id: questionSet.set_id }, {});
    }
    await queryInterface.bulkDelete('users', {
      school_id: ['2099-0001', '2099-0099', '2099-0101', '2099-0102', '2099-0103', '2099-0104'],
    }, {});
  },
};
