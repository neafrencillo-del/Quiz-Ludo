'use strict';

// Seeds the four answer options of the demo question "What does CPU stand for?".
// Safe to run again: it does nothing when the question already has choices.
module.exports = {
  async up(queryInterface, Sequelize) {
    const sequelize = queryInterface.sequelize;

    const questions = await sequelize.query(
      "SELECT question_id FROM questions WHERE question_text = 'What does CPU stand for?' ORDER BY question_id",
      { type: Sequelize.QueryTypes.SELECT }
    );

    for (const { question_id } of questions) {
      const [{ n }] = await sequelize.query(
        'SELECT COUNT(*)::int AS n FROM choices WHERE question_id = :question_id',
        { replacements: { question_id }, type: Sequelize.QueryTypes.SELECT }
      );
      if (n > 0) continue;

      await queryInterface.bulkInsert('choices', [
        { question_id, choice_text: 'Central Processing Unit', is_correct: true, position: 1 },
        { question_id, choice_text: 'Computer Personal Unit', is_correct: false, position: 2 },
        { question_id, choice_text: 'Central Processor Utility', is_correct: false, position: 3 },
        { question_id, choice_text: 'Control Processing Unit', is_correct: false, position: 4 },
      ]);
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('choices', null, {});
  },
};
