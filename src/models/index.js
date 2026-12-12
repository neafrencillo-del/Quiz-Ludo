// ONE Sequelize instance (one connection pool) for the whole API.
// Every other file imports it from here - nobody opens a second one.
const { Sequelize, DataTypes } = require('sequelize');
const env = require('../config/env');
const dbConfig = require('../config/database')[env.nodeEnv];

const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  dbConfig
);

const User = require('./user')(sequelize, DataTypes);
const Host = require('./host')(sequelize, DataTypes);
const QuestionSet = require('./question-set')(sequelize, DataTypes);
const Question = require('./question')(sequelize, DataTypes);
const GameSession = require('./game-session')(sequelize, DataTypes);
const Player = require('./player')(sequelize, DataTypes);
const TokenPosition = require('./token-position')(sequelize, DataTypes);

User.hasOne(Host, { foreignKey: 'user_id', as: 'hostProfile' });
Host.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
User.hasMany(QuestionSet, { foreignKey: 'host_id', as: 'questionSets' });
QuestionSet.belongsTo(User, { foreignKey: 'host_id', as: 'host' });
QuestionSet.hasMany(Question, { foreignKey: 'set_id', as: 'questions', onDelete: 'CASCADE' });
Question.belongsTo(QuestionSet, { foreignKey: 'set_id', as: 'questionSet' });
QuestionSet.hasMany(GameSession, { foreignKey: 'set_id', as: 'sessions' });
GameSession.belongsTo(QuestionSet, { foreignKey: 'set_id', as: 'questionSet' });
User.hasMany(GameSession, { foreignKey: 'user_id', as: 'hostedSessions' });
GameSession.belongsTo(User, { foreignKey: 'user_id', as: 'host' });
GameSession.hasMany(Player, { foreignKey: 'session_id', as: 'players', onDelete: 'CASCADE' });
Player.belongsTo(GameSession, { foreignKey: 'session_id', as: 'session' });
User.hasMany(Player, { foreignKey: 'user_id', as: 'playerSeats' });
Player.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Player.hasOne(TokenPosition, { foreignKey: 'player_id', as: 'tokenPosition' });
TokenPosition.belongsTo(Player, { foreignKey: 'player_id', as: 'player' });

module.exports = {
  sequelize,
  Sequelize,
  DataTypes,
  User,
  Host,
  QuestionSet,
  Question,
  GameSession,
  Player,
  TokenPosition,
};
