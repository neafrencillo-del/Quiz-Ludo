'use strict';

const sequences = [
  ['users', 'user_id'],
  ['hosts', 'host_id'],
  ['question_sets', 'set_id'],
  ['questions', 'question_id'],
  ['sessions', 'session_id'],
  ['session_players', 'player_id'],
  ['token_positions', 'position_id'],
];

module.exports = {
  async up(queryInterface) {
    for (const [table, column] of sequences) {
      await queryInterface.sequelize.query(`
        SELECT setval(
          pg_get_serial_sequence('${table}', '${column}'),
          GREATEST(COALESCE(MAX(${column}), 1), 1),
          COUNT(*) > 0
        )
        FROM ${table};
      `);
    }
  },

  async down() {},
};
