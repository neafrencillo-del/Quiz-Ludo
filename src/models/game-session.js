// A game. The table is called "sessions"; the host is stored in sessions.user_id.
module.exports = (sequelize, DataTypes) =>
  sequelize.define(
    'GameSession',
    {
      session_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      host_id: { type: DataTypes.INTEGER, field: 'user_id' },
      set_id: { type: DataTypes.INTEGER },
      join_pin: { type: DataTypes.STRING(6) },
      status: { type: DataTypes.STRING(50), allowNull: false, defaultValue: 'LOBBY' },
      max_players: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 4 },
      started_at: { type: DataTypes.DATE },
      ended_at: { type: DataTypes.DATE },
      question_started_at: { type: DataTypes.DATE },
      current_position: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    },
    { tableName: 'sessions', timestamps: true, createdAt: 'created_at', updatedAt: 'updated_at' }
  );
