const { body, param, query } = require('express-validator');

const codeParam = [
  param('code').trim().notEmpty().withMessage('Session code is required.'),
];

const createRules = [
  body('set_id')
    .notEmpty()
    .withMessage('set_id is required.')
    .isInt({ min: 1 })
    .withMessage('set_id must be a positive integer.'),
];

const statusRules = [
  body('status')
    .optional()
    .isIn(['LOBBY', 'RUNNING', 'CLOSED'])
    .withMessage('status must be LOBBY, RUNNING, or CLOSED.'),
  body('current_position')
    .optional()
    .isInt({ min: 1 })
    .withMessage('current_position must be a positive integer.'),
];

const joinRules = [
  body('nickname').optional().trim().isLength({ min: 1, max: 60 }),
];

const answerRules = [
  body('question_id')
    .notEmpty()
    .withMessage('question_id is required.')
    .isInt({ min: 1 })
    .withMessage('question_id must be a positive integer.'),
  body('choice_id')
    .notEmpty()
    .withMessage('choice_id is required.')
    .isInt({ min: 1 })
    .withMessage('choice_id must be a positive integer.'),
];

const leaderboardQuery = [
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('limit must be between 1 and 100.'),
];

module.exports = {
  codeParam,
  createRules,
  statusRules,
  joinRules,
  answerRules,
  leaderboardQuery,
};