module.exports = (sequelize, DataTypes) => {
  const GameSession = sequelize.define(
    'GameSession',
    {
      session_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      set_id: { type: DataTypes.INTEGER, allowNull: true },
      user_id: { type: DataTypes.INTEGER, allowNull: true },
      join_pin: { type: DataTypes.STRING(6), allowNull: true },
      status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'waiting' },
      started_at: { type: DataTypes.DATE, allowNull: true },
      ended_at: { type: DataTypes.DATE, allowNull: true },
    },
    { tableName: 'sessions', timestamps: true, createdAt: 'created_at', updatedAt: 'updated_at' }
  );

  GameSession.prototype.toJson = function toJson(playerCount = undefined) {
    const json = {
      session_id: this.session_id,
      set_id: this.set_id,
      join_pin: this.join_pin,
      status: this.status.toUpperCase() === 'ACTIVE' ? 'STARTED' : this.status.toUpperCase(),
      started_at: this.started_at,
      ended_at: this.ended_at,
      created_at: this.created_at,
    };
    if (playerCount !== undefined) json.player_count = playerCount;
    return json;
  };

  return GameSession;
};
