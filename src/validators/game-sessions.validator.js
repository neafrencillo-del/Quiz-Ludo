const { body, param, checkExact } = require('express-validator');

const noBody = checkExact([], { locations: ['body'] });

const sessionId = param('sessionId')
  .isInt({ min: 1 })
  .withMessage('sessionId must be a positive integer.')
  .toInt();

const setId = body('set_id')
  .exists({ values: 'falsy' })
  .withMessage('set_id is required and must be a positive integer.')
  .bail()
  .isInt({ min: 1 })
  .withMessage('set_id must be a positive integer.')
  .toInt();

const requestedStatus = body('status')
  .exists({ values: 'falsy' })
  .withMessage('status is required.')
  .bail()
  .isIn(['WAITING', 'STARTED', 'CLOSED'])
  .withMessage('status must be WAITING, STARTED, or CLOSED.');

const joinCode = body('join_code')
  .exists({ values: 'falsy' })
  .withMessage('join_code is required and must contain exactly six digits.')
  .bail()
  .matches(/^\d{6}$/)
  .withMessage('join_code must contain exactly six digits.');

const nickname = body('nickname')
  .exists({ values: 'falsy' })
  .withMessage('nickname is required and cannot be empty.')
  .bail()
  .isString()
  .withMessage('nickname must be a string.')
  .bail()
  .trim()
  .isLength({ min: 2, max: 32 })
  .withMessage('nickname must be between 2 and 32 characters.')
  .bail()
  .matches(/^[\p{L}\p{N} _.-]+$/u)
  .withMessage('nickname may contain letters, numbers, spaces, periods, underscores, and hyphens only.');

const createSession = [
  checkExact([setId], { locations: ['body'] }),
];

const updateStatus = [
  sessionId,
  checkExact([requestedStatus], { locations: ['body'] }),
];

const byId = [sessionId, noBody];

const byJoinPin = [
  param('joinCode')
    .matches(/^\d{6}$/)
    .withMessage('joinCode must contain exactly six digits.'),
  noBody,
];

const join = [
  checkExact([joinCode, nickname], { locations: ['body'] }),
];

module.exports = { createSession, updateStatus, byId, byJoinPin, join, noBody };
