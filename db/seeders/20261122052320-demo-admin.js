'use strict';

const bcrypt = require('bcryptjs');

module.exports = {
  async up(queryInterface) {
    // Same demo password as the other demo accounts (see README, "Demo accounts").
    const hash = await bcrypt.hash('QuizLudo123!', 10);
    await queryInterface.bulkInsert('users', [
      {
        school_id: 'ADMIN-001',
        full_name: 'Demo Administrator',
        email: 'admin001@quizludo.test',
        role: 'ADMIN',
        password_hash: hash,
        created_at: new Date(),
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('users', { school_id: 'ADMIN-001' });
  },
};