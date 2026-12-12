'use strict';

module.exports = {
  async up(queryInterface) {
    const [[host]] = await queryInterface.sequelize.query(
      "SELECT user_id FROM users WHERE school_id = '2099-0001';"
    );
    if (!host) throw new Error('Demo host 2099-0001 must be seeded before question sets.');

    const [[existing]] = await queryInterface.sequelize.query(
      "SELECT set_id FROM question_sets WHERE title = 'Library Orientation Basics' LIMIT 1;"
    );
    if (!existing) {
      await queryInterface.bulkInsert('question_sets', [{
        host_id: host.user_id,
        title: 'Library Orientation Basics',
        subject: 'Library services',
        is_public: true,
        created_at: new Date(),
      }]);
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('question_sets', { title: 'Library Orientation Basics' }, {});
  },
};
