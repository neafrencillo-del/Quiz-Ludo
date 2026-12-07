'use strict';

/** Adds the columns the question bank (M2) and the Hub results (line F) need. */
module.exports = {
  async up(queryInterface, Sequelize) {
    // A game has a join code, uses one question set, and has a start and an end time.
    await queryInterface.addColumn('sessions', 'code', { type: Sequelize.STRING(6), allowNull: true, unique: true });
    await queryInterface.addColumn('sessions', 'question_set_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: { model: 'question_sets', key: 'set_id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    });
    await queryInterface.addColumn('sessions', 'started_at', { type: Sequelize.DATE, allowNull: true });
    await queryInterface.addColumn('sessions', 'ended_at', { type: Sequelize.DATE, allowNull: true });

    // A player has a nickname, a score and a completed flag.
    await queryInterface.addColumn('session_players', 'nickname', { type: Sequelize.STRING(20), allowNull: true });
    await queryInterface.addColumn('session_players', 'score', { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 });
    await queryInterface.addColumn('session_players', 'completed', { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false });

    // The server decides the order of questions in a set.
    await queryInterface.addColumn('questions', 'position', { type: Sequelize.INTEGER, allowNull: true });

    // The picture of a question set (a file name, set by the upload).
    await queryInterface.addColumn('question_sets', 'cover', { type: Sequelize.STRING(255), allowNull: true });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('question_sets', 'cover');
    await queryInterface.removeColumn('questions', 'position');
    await queryInterface.removeColumn('session_players', 'completed');
    await queryInterface.removeColumn('session_players', 'score');
    await queryInterface.removeColumn('session_players', 'nickname');
    await queryInterface.removeColumn('sessions', 'ended_at');
    await queryInterface.removeColumn('sessions', 'started_at');
    await queryInterface.removeColumn('sessions', 'question_set_id');
    await queryInterface.removeColumn('sessions', 'code');
  },
};