const { body, param, checkExact } = require('express-validator');

const noBody = checkExact([], { locations: ['body'] });

const setId = param('setId')
  .isInt({ min: 1 })
  .withMessage('setId must be a positive integer.')
  .toInt();

const titleRequired = body('title')
  .exists({ values: 'falsy' })
  .withMessage('title is required and cannot be empty.')
  .bail()
  .isString()
  .withMessage('title must be a string.')
  .bail()
  .trim()
  .isLength({ min: 3, max: 120 })
  .withMessage('title must be between 3 and 120 characters.');

const subjectOptional = body('subject')
  .optional({ nullable: true })
  .isString()
  .withMessage('subject must be a string or null.')
  .bail()
  .trim()
  .isLength({ max: 100 })
  .withMessage('subject must be at most 100 characters.')
  .bail()
  .custom((value) => value.length > 0)
  .withMessage('subject cannot be empty.');

const publicOptional = body('is_public')
  .optional()
  .isBoolean({ strict: true })
  .withMessage('is_public must be a boolean.');

const titleUpdate = body('title')
  .optional()
  .isString()
  .withMessage('title must be a string.')
  .bail()
  .trim()
  .isLength({ min: 3, max: 120 })
  .withMessage('title must be between 3 and 120 characters.');

const hasUpdateField = body('title')
  .custom((_, { req }) => ['title', 'subject', 'is_public'].some((key) => Object.prototype.hasOwnProperty.call(req.body || {}, key)))
  .withMessage('Provide at least one of title, subject, or is_public to update.');

const createQuestionSet = [
  checkExact([titleRequired, subjectOptional, publicOptional], { locations: ['body'] }),
];

const updateQuestionSet = [
  setId,
  checkExact([hasUpdateField, titleUpdate, subjectOptional, publicOptional], { locations: ['body'] }),
];

const byId = [setId, noBody];

module.exports = { createQuestionSet, updateQuestionSet, byId, noBody };
