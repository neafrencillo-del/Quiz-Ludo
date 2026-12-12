module.exports = (sequelize, DataTypes) =>
  sequelize.define(
    'TokenPosition',
    {
      position_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      player_id: { type: DataTypes.INTEGER, allowNull: false },
      position: { type: DataTypes.INTEGER, allowNull: false },
    },
    { tableName: 'token_positions', timestamps: true, createdAt: false, updatedAt: 'updated_at' }
  );
