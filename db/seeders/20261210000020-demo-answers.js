'use strict';

// Seeds one answer per player of the finished demo game (session 99, players 991-993)
// for the demo question. Safe to run again: UNIQUE (player_id, question_id) skips repeats.
module.exports = {
  async up(queryInterface, Sequelize) {
    const sequelize = queryInterface.sequelize;

    const [question] = await sequelize.query(
      "SELECT question_id FROM questions WHERE question_text = 'What does CPU stand for?' ORDER BY question_id LIMIT 1",
      { type: Sequelize.QueryTypes.SELECT }
    );
    if (!question) return;

    const choices = await sequelize.query(
      'SELECT choice_id, is_correct FROM choices WHERE question_id = :qid ORDER BY position',
      { replacements: { qid: question.question_id }, type: Sequelize.QueryTypes.SELECT }
    );
    const right = choices.find((c) => c.is_correct);
    const wrong = choices.find((c) => !c.is_correct);
    if (!right || !wrong) return;

    const rows = [
      { player_id: 991, choice: right, elapsed_ms: 4200, points: 1000 }, // Ben
      { player_id: 992, choice: right, elapsed_ms: 9100, points: 800 },  // Ana
      { player_id: 993, choice: wrong, elapsed_ms: 15000, points: 0 },   // Cara
    ];

    for (const r of rows) {
      await sequelize.query(
        `INSERT INTO answers (player_id, question_id, choice_id, is_correct, elapsed_ms, points_awarded, answered_at)
         SELECT :player_id, :question_id, :choice_id, :is_correct, :elapsed_ms, :points, NOW()
          WHERE EXISTS (SELECT 1 FROM session_players WHERE player_id = :player_id)
         ON CONFLICT (player_id, question_id) DO NOTHING`,
        {
          replacements: {
            player_id: r.player_id,
            question_id: question.question_id,
            choice_id: r.choice.choice_id,
            is_correct: r.choice.is_correct,
            elapsed_ms: r.elapsed_ms,
            points: r.points,
          },
        }
      );
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('answers', { player_id: [991, 992, 993] }, {});
  },
};