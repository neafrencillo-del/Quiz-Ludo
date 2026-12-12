module.exports = (sequelize, DataTypes) => {
  const QuestionSet = sequelize.define(
    'QuestionSet',
    {
      set_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      host_id: { type: DataTypes.INTEGER, allowNull: false },
      title: { type: DataTypes.STRING(255), allowNull: false },
      subject: { type: DataTypes.STRING(100), allowNull: true },
      is_public: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    },
    { tableName: 'question_sets', timestamps: true, createdAt: 'created_at', updatedAt: false }
  );

  QuestionSet.prototype.toJson = function toJson() {
    return {
      set_id: this.set_id,
      host_id: this.host_id,
      title: this.title,
      subject: this.subject,
      is_public: this.is_public,
      created_at: this.created_at,
    };
  };

  return QuestionSet;
};
