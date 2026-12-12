'use strict';

const { randomInt } = require('crypto');

const tableNames = [
  'users',
  'hosts',
  'question_sets',
  'questions',
  'sessions',
  'session_players',
  'token_positions',
];

async function existingTables(queryInterface) {
  const tables = await queryInterface.showAllTables();
  return new Set(tables.map((table) => (
    typeof table === 'string' ? table : table.tableName || table.table_name
  )));
}

async function createIfMissing(queryInterface, tables, name, columns) {
  if (tables.has(name)) return;
  await queryInterface.createTable(name, columns);
  tables.add(name);
}

async function addColumnIfMissing(queryInterface, table, column, definition) {
  const columns = await queryInterface.describeTable(table);
  if (!columns[column]) await queryInterface.addColumn(table, column, definition);
}

async function addConstraintIfMissing(queryInterface, table, name, definition) {
  const [constraints] = await queryInterface.sequelize.query(
    `SELECT conname FROM pg_constraint WHERE conrelid = '${table}'::regclass;`
  );
  if (!constraints.some((constraint) => constraint.conname === name)) {
    await queryInterface.addConstraint(table, { ...definition, name });
  }
}

async function addUniqueIfMissing(queryInterface, table, fields, name) {
  const [constraints] = await queryInterface.sequelize.query(
    `SELECT c.conname, array_agg(a.attname::text ORDER BY a.attname::text) AS columns
       FROM pg_constraint c
       JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = ANY(c.conkey)
      WHERE c.conrelid = '${table}'::regclass AND c.contype = 'u'
      GROUP BY c.conname;`
  );
  const expected = [...fields].sort().join(',');
  if (!constraints.some((constraint) => constraint.columns.join(',') === expected)) {
    await queryInterface.addConstraint(table, { fields, type: 'unique', name });
  }
}

module.exports = {
  async up(queryInterface, Sequelize) {
    const tables = await existingTables(queryInterface);

    await createIfMissing(queryInterface, tables, 'users', {
      user_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
      school_id: { type: Sequelize.STRING(20), allowNull: false, unique: true },
      full_name: { type: Sequelize.STRING(100), allowNull: false },
      email: { type: Sequelize.STRING(255), allowNull: false, unique: true },
      role: { type: Sequelize.STRING(20), allowNull: false, defaultValue: 'PLAYER' },
      password_hash: { type: Sequelize.STRING(255), allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });

    await createIfMissing(queryInterface, tables, 'hosts', {
      host_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
      user_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        unique: true,
        references: { model: 'users', key: 'user_id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });

    await createIfMissing(queryInterface, tables, 'question_sets', {
      set_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
      host_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'users', key: 'user_id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      title: { type: Sequelize.STRING(255), allowNull: false },
      subject: { type: Sequelize.STRING(100), allowNull: true },
      is_public: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });

    await createIfMissing(queryInterface, tables, 'questions', {
      question_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
      set_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'question_sets', key: 'set_id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      question_text: { type: Sequelize.TEXT, allowNull: false },
      option_a: { type: Sequelize.STRING(255), allowNull: false },
      option_b: { type: Sequelize.STRING(255), allowNull: false },
      option_c: { type: Sequelize.STRING(255), allowNull: true },
      option_d: { type: Sequelize.STRING(255), allowNull: true },
      correct_answer: { type: Sequelize.STRING(10), allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });

    await createIfMissing(queryInterface, tables, 'sessions', {
      session_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
      user_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'users', key: 'user_id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      set_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'question_sets', key: 'set_id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      join_pin: { type: Sequelize.STRING(6), allowNull: true },
      status: { type: Sequelize.STRING(20), allowNull: false, defaultValue: 'waiting' },
      started_at: { type: Sequelize.DATE, allowNull: true },
      ended_at: { type: Sequelize.DATE, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });

    await createIfMissing(queryInterface, tables, 'session_players', {
      player_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
      session_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'sessions', key: 'session_id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      user_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'users', key: 'user_id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      color: { type: Sequelize.STRING(20), allowNull: false },
      nickname: { type: Sequelize.STRING(32), allowNull: true },
      score: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      status: { type: Sequelize.STRING(20), allowNull: false, defaultValue: 'JOINED' },
      joined_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });

    await createIfMissing(queryInterface, tables, 'token_positions', {
      position_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
      player_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'session_players', key: 'player_id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      position: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });

    await addColumnIfMissing(queryInterface, 'sessions', 'set_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: { model: 'question_sets', key: 'set_id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    });
    await addColumnIfMissing(queryInterface, 'sessions', 'join_pin', {
      type: Sequelize.STRING(6),
      allowNull: true,
    });
    await addColumnIfMissing(queryInterface, 'sessions', 'started_at', {
      type: Sequelize.DATE,
      allowNull: true,
    });
    await addColumnIfMissing(queryInterface, 'sessions', 'ended_at', {
      type: Sequelize.DATE,
      allowNull: true,
    });

    const [existingPlayerColumns] = await queryInterface.sequelize.query(
      "SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'session_players';"
    );
    const playerColumns = new Set(existingPlayerColumns.map((column) => column.column_name));
    if (!playerColumns.has('nickname')) {
      await queryInterface.addColumn('session_players', 'nickname', {
        type: Sequelize.STRING(32),
        allowNull: true,
      });
    }
    if (!playerColumns.has('score')) {
      await queryInterface.addColumn('session_players', 'score', {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      });
    }
    if (!playerColumns.has('status')) {
      await queryInterface.addColumn('session_players', 'status', {
        type: Sequelize.STRING(20),
        allowNull: false,
        defaultValue: 'JOINED',
      });
      await queryInterface.sequelize.query(
        `UPDATE session_players p
           SET status = 'COMPLETED'
          FROM sessions s
         WHERE s.session_id = p.session_id AND LOWER(s.status) = 'closed';`
      );
    }

    await addUniqueIfMissing(queryInterface, 'hosts', ['user_id'], 'uq_hosts_user');
    await addUniqueIfMissing(queryInterface, 'session_players', ['session_id', 'user_id'], 'uq_session_players_session_user');
    await addUniqueIfMissing(queryInterface, 'session_players', ['session_id', 'color'], 'uq_session_players_session_color');
    await addUniqueIfMissing(queryInterface, 'session_players', ['session_id', 'nickname'], 'uq_session_players_session_nickname');
    await addConstraintIfMissing(queryInterface, 'sessions', 'uq_sessions_join_pin', {
      fields: ['join_pin'],
      type: 'unique',
    });
    await addConstraintIfMissing(queryInterface, 'sessions', 'ck_sessions_join_pin_six_digits', {
      fields: ['join_pin'],
      type: 'check',
      where: Sequelize.literal("join_pin IS NULL OR join_pin ~ '^[0-9]{6}$'"),
    });
    await addConstraintIfMissing(queryInterface, 'session_players', 'ck_session_players_nonnegative_score', {
      fields: ['score'],
      type: 'check',
      where: Sequelize.literal('score >= 0'),
    });

    const [sessionsWithoutJoinPin] = await queryInterface.sequelize.query(
      'SELECT session_id FROM sessions WHERE join_pin IS NULL ORDER BY session_id;'
    );
    const [existingJoinPins] = await queryInterface.sequelize.query(
      'SELECT join_pin FROM sessions WHERE join_pin IS NOT NULL;'
    );
    const usedJoinPins = new Set(existingJoinPins.map((session) => session.join_pin));
    for (const { session_id: sessionId } of sessionsWithoutJoinPin) {
      let joinPin;
      do {
        joinPin = String(randomInt(100000, 1000000));
      } while (usedJoinPins.has(joinPin));
      usedJoinPins.add(joinPin);
      await queryInterface.bulkUpdate('sessions', { join_pin: joinPin }, { session_id: sessionId });
    }

    await queryInterface.sequelize.query(
      `UPDATE sessions
          SET started_at = COALESCE(started_at, created_at)
        WHERE LOWER(status) IN ('active', 'closed');`
    );
    await queryInterface.sequelize.query(
      `UPDATE sessions
          SET ended_at = COALESCE(ended_at, updated_at, created_at)
        WHERE LOWER(status) = 'closed';`
    );
  },

  async down(queryInterface) {
    const [legacyMigrations] = await queryInterface.sequelize.query(
      `SELECT name FROM "SequelizeMeta" WHERE name LIKE '20261015%';`
    );

    if (legacyMigrations.length === 0) {
      for (const table of [...tableNames].reverse()) {
        await queryInterface.dropTable(table);
      }
      return;
    }

    for (const [table, constraint] of [
      ['session_players', 'ck_session_players_nonnegative_score'],
      ['session_players', 'uq_session_players_session_nickname'],
      ['session_players', 'uq_session_players_session_color'],
      ['session_players', 'uq_session_players_session_user'],
      ['sessions', 'ck_sessions_join_pin_six_digits'],
      ['sessions', 'uq_sessions_join_pin'],
      ['hosts', 'uq_hosts_user'],
    ]) {
      const [constraints] = await queryInterface.sequelize.query(
        `SELECT conname FROM pg_constraint WHERE conrelid = '${table}'::regclass;`
      );
      if (constraints.some((row) => row.conname === constraint)) {
        await queryInterface.removeConstraint(table, constraint);
      }
    }

    for (const [table, column] of [
      ['session_players', 'status'],
      ['session_players', 'score'],
      ['session_players', 'nickname'],
      ['sessions', 'ended_at'],
      ['sessions', 'started_at'],
      ['sessions', 'join_pin'],
      ['sessions', 'set_id'],
    ]) {
      const columns = await queryInterface.describeTable(table);
      if (columns[column]) await queryInterface.removeColumn(table, column);
    }
  },
};
