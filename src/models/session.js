module.exports = (sequelize, DataTypes) =>
  sequelize.define(
    'Session',
    {
      session_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      user_id: { type: DataTypes.INTEGER },
      status: { type: DataTypes.STRING(50), allowNull: false },
      code: { type: DataTypes.STRING(6) },
      question_set_id: { type: DataTypes.INTEGER },
      started_at: { type: DataTypes.DATE },
      ended_at: { type: DataTypes.DATE },
    },
    { tableName: 'sessions', timestamps: true, createdAt: 'created_at', updatedAt: 'updated_at' }
  );