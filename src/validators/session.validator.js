const { body, param, query } = require('express-validator');

const codeParam = param('code')
  .matches(/^[1-9][0-9]{5}$/).withMessage('the join code must be six digits');

const createRules = [
  body('set_id').isInt({ min: 1 }).withMessage('set_id must be a positive integer').toInt(),
];

// status and/or current_position; at least one of them.
const statusRules = [
  codeParam,
  body('status').optional().isIn(['RUNNING', 'CLOSED']).withMessage('status must be RUNNING or CLOSED'),
  body('current_position').optional().isInt({ min: 1 }).withMessage('current_position must be a whole number from 1').toInt(),
  body().custom((value) => {
    const sent = Object.keys(value || {});
    if (!sent.includes('status') && !sent.includes('current_position')) {
      throw new Error('send status, current_position, or both');
    }
    return true;
  }),
];

const joinRules = [
  codeParam,
  body('nickname')
    .exists().withMessage('nickname is required').bail()
    .isString().withMessage('nickname must be text').bail()
    .trim()
    .isLength({ min: 2, max: 24 }).withMessage('nickname must be 2 to 24 characters long'),
];

const answerRules = [
  codeParam,
  body('question_id').isInt({ min: 1 }).withMessage('question_id must be a positive whole number').toInt(),
  body('choice_id').isInt({ min: 1 }).withMessage('choice_id must be a positive whole number').toInt(),
];

const leaderboardRules = [
  codeParam,
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('limit must be 1 to 50').toInt(),
];

module.exports = { codeParam, createRules, statusRules, joinRules, answerRules, leaderboardRules };
