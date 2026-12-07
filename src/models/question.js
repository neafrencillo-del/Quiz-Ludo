module.exports = (sequelize, DataTypes) =>
  sequelize.define(
    'Question',
    {
      question_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      set_id: { type: DataTypes.INTEGER, allowNull: false },
      question_text: { type: DataTypes.TEXT, allowNull: false },
      option_a: { type: DataTypes.STRING(255), allowNull: false },
      option_b: { type: DataTypes.STRING(255), allowNull: false },
      option_c: { type: DataTypes.STRING(255) },
      option_d: { type: DataTypes.STRING(255) },
      correct_answer: { type: DataTypes.STRING(10), allowNull: false },
      position: { type: DataTypes.INTEGER },
    },
    { tableName: 'questions', timestamps: true, createdAt: 'created_at', updatedAt: false }
  );