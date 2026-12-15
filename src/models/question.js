module.exports = (sequelize, DataTypes) =>
  sequelize.define(
    'Question',
    {
      question_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      set_id: { type: DataTypes.INTEGER, allowNull: false },
      question_text: { type: DataTypes.TEXT, allowNull: false },
      position: { type: DataTypes.INTEGER, allowNull: false },
      time_limit_seconds: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 20 },
      base_points: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1000 },
    },
    { tableName: 'questions', timestamps: true, createdAt: 'created_at', updatedAt: false }
  );
