'use strict';

/**
 * Runs LAST (highest timestamp). Earlier seeders insert rows with fixed ids
 * (session_id 1 and 99, player_id 1 and 991-993, ...). Postgres does not move
 * its id counters when that happens, so the first new row would get id 1 and
 * collide with the seed row (409). This moves every counter past MAX(id).
 *
 * It finds the tables itself, so it also covers new tables.
 * It is safe to run more than once.
 */
module.exports = {
  async up(queryInterface, Sequelize) {
    const sequelize = queryInterface.sequelize;

    // Every column in the public schema that is fed by a sequence.
    const cols = await sequelize.query(
      `SELECT table_name, column_name
         FROM information_schema.columns
        WHERE table_schema = 'public'
          AND column_default LIKE 'nextval(%'
          AND table_name <> 'SequelizeMeta'
        ORDER BY table_name`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    for (const { table_name: table, column_name: col } of cols) {
      const [row] = await sequelize.query(
        `SELECT pg_get_serial_sequence('public."${table}"', '${col}') AS seq`,
        { type: Sequelize.QueryTypes.SELECT }
      );
      if (!row || !row.seq) continue;

      // Table has rows: next id = MAX + 1. Empty table: next id = 1.
      await sequelize.query(
        `SELECT setval(
           '${row.seq}',
           COALESCE((SELECT MAX("${col}") FROM public."${table}"), 1),
           (SELECT MAX("${col}") IS NOT NULL FROM public."${table}")
         )`
      );
    }
  },

  async down() {
    // Nothing to undo: moving a counter forward changes no data.
  },
};