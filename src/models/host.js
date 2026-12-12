module.exports = (sequelize, DataTypes) =>
  sequelize.define(
    'Host',
    {
      host_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      user_id: { type: DataTypes.INTEGER, allowNull: false, unique: true },
    },
    { tableName: 'hosts', timestamps: true, createdAt: 'created_at', updatedAt: false }
  );
