module.exports = (sequelize, DataTypes) => {
  const Player = sequelize.define(
    'Player',
    {
      player_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      session_id: { type: DataTypes.INTEGER, allowNull: false },
      user_id: { type: DataTypes.INTEGER, allowNull: false },
      color: { type: DataTypes.STRING(20), allowNull: false },
      nickname: { type: DataTypes.STRING(32), allowNull: true },
      score: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'JOINED' },
    },
    { tableName: 'session_players', timestamps: true, createdAt: 'joined_at', updatedAt: false }
  );

  Player.prototype.toJson = function toJson() {
    return {
      player_id: this.player_id,
      session_id: this.session_id,
      nickname: this.nickname,
      color: this.color,
      seat: this.color,
      score: this.score,
      status: this.status.toUpperCase(),
    };
  };

  return Player;
};
