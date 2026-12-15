'use strict';

// Week 13: the columns and tables the game needs.
//   question_sets  + picture
//   questions      + position, time_limit_seconds, base_points; the four option_x columns
//                    and correct_answer move into the new choices table
//   choices        NEW  (one row per answer option; at most ONE correct per question)
//   sessions       + set_id, join_pin, max_players, started_at, ended_at,
//                    question_started_at, current_position
//   session_players+ nickname, score, last_seen_at, completed
//   answers        NEW  (UNIQUE player + question: one answer per player per question)

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const q = (sql) => queryInterface.sequelize.query(sql);

    // ---- question_sets
    await queryInterface.addColumn('question_sets', 'picture', { type: Sequelize.STRING(255), allowNull: true });

    // ---- questions
    await queryInterface.addColumn('questions', 'position', { type: Sequelize.INTEGER, allowNull: false, defaultValue: 1 });
    await queryInterface.addColumn('questions', 'time_limit_seconds', { type: Sequelize.INTEGER, allowNull: false, defaultValue: 20 });
    await queryInterface.addColumn('questions', 'base_points', { type: Sequelize.INTEGER, allowNull: false, defaultValue: 1000 });
    await q(`UPDATE questions SET position = ranked.n
             FROM (SELECT question_id, ROW_NUMBER() OVER (PARTITION BY set_id ORDER BY question_id) AS n FROM questions) ranked
             WHERE questions.question_id = ranked.question_id`);

    // ---- choices
    await queryInterface.createTable('choices', {
      choice_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
      question_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'questions', key: 'question_id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      choice_text: { type: Sequelize.STRING(255), allowNull: false },
      is_correct: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      position: { type: Sequelize.INTEGER, allowNull: false },
    });
    await queryInterface.addConstraint('choices', {
      fields: ['question_id', 'position'],
      type: 'unique',
      name: 'choices_question_position_unique',
    });
    // The database itself refuses a second correct choice for the same question.
    await q('CREATE UNIQUE INDEX choices_one_correct_per_question ON choices (question_id) WHERE is_correct');

    // Move the old option_a..d columns into choices, then drop them.
    await q(`INSERT INTO choices (question_id, choice_text, is_correct, position)
             SELECT question_id, option_a, UPPER(correct_answer) = 'A', 1 FROM questions
             UNION ALL SELECT question_id, option_b, UPPER(correct_answer) = 'B', 2 FROM questions
             UNION ALL SELECT question_id, option_c, UPPER(correct_answer) = 'C', 3 FROM questions WHERE option_c IS NOT NULL
             UNION ALL SELECT question_id, option_d, UPPER(correct_answer) = 'D', 4 FROM questions WHERE option_d IS NOT NULL`);
    for (const column of ['option_a', 'option_b', 'option_c', 'option_d', 'correct_answer']) {
      await queryInterface.removeColumn('questions', column);
    }

    // ---- sessions
    await queryInterface.addColumn('sessions', 'set_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: { model: 'question_sets', key: 'set_id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    });
    await queryInterface.addColumn('sessions', 'join_pin', { type: Sequelize.STRING(6), allowNull: true });
    await queryInterface.addColumn('sessions', 'max_players', { type: Sequelize.INTEGER, allowNull: false, defaultValue: 4 });
    await queryInterface.addColumn('sessions', 'started_at', { type: Sequelize.DATE, allowNull: true });
    await queryInterface.addColumn('sessions', 'ended_at', { type: Sequelize.DATE, allowNull: true });
    await queryInterface.addColumn('sessions', 'question_started_at', { type: Sequelize.DATE, allowNull: true });
    await queryInterface.addColumn('sessions', 'current_position', { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 });
    await queryInterface.addConstraint('sessions', {
      fields: ['join_pin'],
      type: 'unique',
      name: 'sessions_join_pin_key',
    });
    await q("ALTER TABLE sessions ALTER COLUMN status SET DEFAULT 'LOBBY'");

    // ---- session_players
    await queryInterface.addColumn('session_players', 'nickname', { type: Sequelize.STRING(24), allowNull: true });
    await queryInterface.addColumn('session_players', 'score', { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 });
    await queryInterface.addColumn('session_players', 'last_seen_at', { type: Sequelize.DATE, allowNull: true });
    await queryInterface.addColumn('session_players', 'completed', { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false });

    // ---- answers
    await queryInterface.createTable('answers', {
      answer_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
      player_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'session_players', key: 'player_id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      question_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'questions', key: 'question_id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      choice_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'choices', key: 'choice_id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      is_correct: { type: Sequelize.BOOLEAN, allowNull: false },
      elapsed_ms: { type: Sequelize.INTEGER, allowNull: false },
      points_awarded: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      answered_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });
    await queryInterface.addConstraint('answers', {
      fields: ['player_id', 'question_id'],
      type: 'unique',
      name: 'answers_player_question_unique',
    });
  },

  async down(queryInterface, Sequelize) {
    const q = (sql) => queryInterface.sequelize.query(sql);

    await queryInterface.dropTable('answers');

    for (const column of ['completed', 'last_seen_at', 'score', 'nickname']) {
      await queryInterface.removeColumn('session_players', column);
    }

    await q('ALTER TABLE sessions DROP CONSTRAINT sessions_join_pin_key');
    for (const column of ['current_position', 'question_started_at', 'ended_at', 'started_at', 'max_players', 'join_pin', 'set_id']) {
      await queryInterface.removeColumn('sessions', column);
    }
    await q("ALTER TABLE sessions ALTER COLUMN status SET DEFAULT 'active'");

    // Put the option columns back and refill them from choices.
    await q("ALTER TABLE questions ADD COLUMN option_a VARCHAR(255) NOT NULL DEFAULT ''");
    await q("ALTER TABLE questions ADD COLUMN option_b VARCHAR(255) NOT NULL DEFAULT ''");
    await q('ALTER TABLE questions ADD COLUMN option_c VARCHAR(255)');
    await q('ALTER TABLE questions ADD COLUMN option_d VARCHAR(255)');
    await q("ALTER TABLE questions ADD COLUMN correct_answer VARCHAR(10) NOT NULL DEFAULT 'A'");
    const letters = { 1: ['option_a', 'A'], 2: ['option_b', 'B'], 3: ['option_c', 'C'], 4: ['option_d', 'D'] };
    for (const [position, [column, letter]] of Object.entries(letters)) {
      await q(`UPDATE questions SET ${column} = c.choice_text
               FROM choices c WHERE c.question_id = questions.question_id AND c.position = ${position}`);
      await q(`UPDATE questions SET correct_answer = '${letter}'
               FROM choices c WHERE c.question_id = questions.question_id AND c.position = ${position} AND c.is_correct`);
    }
    await q('ALTER TABLE questions ALTER COLUMN option_a DROP DEFAULT');
    await q('ALTER TABLE questions ALTER COLUMN option_b DROP DEFAULT');
    await q('ALTER TABLE questions ALTER COLUMN correct_answer DROP DEFAULT');

    await queryInterface.dropTable('choices');
    for (const column of ['base_points', 'time_limit_seconds', 'position']) {
      await queryInterface.removeColumn('questions', column);
    }
    await queryInterface.removeColumn('question_sets', 'picture');
  },
};
