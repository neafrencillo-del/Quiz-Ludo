'use strict';

module.exports = {
  async up(queryInterface) {
    const [[questionSet]] = await queryInterface.sequelize.query(
      "SELECT set_id FROM question_sets WHERE title = 'Library Orientation Basics' LIMIT 1;"
    );
    if (!questionSet) {
      throw new Error('The Library Orientation Basics question set must be seeded first.');
    }

    const [[existing]] = await queryInterface.sequelize.query(
      'SELECT question_id FROM questions WHERE set_id = :setId LIMIT 1;',
      { replacements: { setId: questionSet.set_id } }
    );
    if (existing) return;

    await queryInterface.bulkInsert('questions', [
      {
        set_id: questionSet.set_id,
        question_text: 'Which service is available at the campus library?',
        option_a: 'Research assistance',
        option_b: 'Vehicle registration',
        option_c: 'Sports equipment rental',
        option_d: 'None of the above',
        correct_answer: 'A',
        created_at: new Date(),
      },
      {
        set_id: questionSet.set_id,
        question_text: 'What should a student bring to borrow a book?',
        option_a: 'A valid student ID',
        option_b: 'A sports uniform',
        option_c: 'A visitor parking ticket',
        option_d: 'A personal laptop',
        correct_answer: 'A',
        created_at: new Date(),
      },
    ]);
  },

  async down(queryInterface) {
    const [[questionSet]] = await queryInterface.sequelize.query(
      "SELECT set_id FROM question_sets WHERE title = 'Library Orientation Basics' LIMIT 1;"
    );
    if (questionSet) {
      await queryInterface.bulkDelete('questions', { set_id: questionSet.set_id }, {});
    }
  },
};
