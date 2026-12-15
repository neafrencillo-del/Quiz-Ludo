// One seat in one game. The table is called "session_players".
module.exports = (sequelize, DataTypes) =>
  sequelize.define(
    'Player',
    {
      player_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      session_id: { type: DataTypes.INTEGER, allowNull: false },
      user_id: { type: DataTypes.INTEGER, allowNull: false },
      color: { type: DataTypes.STRING(50), allowNull: false },
      nickname: { type: DataTypes.STRING(24) },
      score: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      last_seen_at: { type: DataTypes.DATE },
      completed: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    },
    { tableName: 'session_players', timestamps: true, createdAt: 'joined_at', updatedAt: false }
  );
