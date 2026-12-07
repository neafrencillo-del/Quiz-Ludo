const { body, param } = require('express-validator');
const { pageRules } = require('./list.validator');

const idParam = param('id')
  .isInt({ min: 1 }).withMessage('id must be a positive whole number')
  .toInt();

const questionIdParam = param('questionId')
  .isInt({ min: 1 }).withMessage('questionId must be a positive whole number')
  .toInt();

// A field that is required when creating and optional when editing.
const field = (name, optional) =>
  optional ? body(name).optional() : body(name).exists().withMessage(`${name} is required`).bail();

const questionText = (optional) => field('question_text', optional)
  .isString().withMessage('question_text must be text')
  .bail()
  .trim()
  .isLength({ min: 3, max: 1000 }).withMessage('question_text must be 3 to 1000 characters long');

const requiredOption = (name, optional) => field(name, optional)
  .isString().withMessage(`${name} must be text`)
  .bail()
  .trim()
  .isLength({ min: 1, max: 255 }).withMessage(`${name} must be 1 to 255 characters long`);

// Options C and D may be left out, or sent as null to remove them.
const extraOption = (name) => body(name)
  .optional({ values: 'null' })
  .isString().withMessage(`${name} must be text`)
  .bail()
  .trim()
  .isLength({ min: 1, max: 255 }).withMessage(`${name} must be 1 to 255 characters long`);

// Exactly ONE correct answer: a single letter. "A,B" or ["A","B"] is rejected.
const correctAnswer = (optional) => field('correct_answer', optional)
  .isString().withMessage('correct_answer must be a single letter, not a list')
  .bail()
  .trim()
  .toUpperCase()
  .isIn(['A', 'B', 'C', 'D']).withMessage('correct_answer must be exactly one of A, B, C, D');

const FIELDS = ['question_text', 'option_a', 'option_b', 'option_c', 'option_d', 'correct_answer'];

const createRules = [
  idParam,
  questionText(false),
  requiredOption('option_a', false),
  requiredOption('option_b', false),
  extraOption('option_c'),
  extraOption('option_d'),
  correctAnswer(false),
];

const updateRules = [
  idParam,
  questionIdParam,
  questionText(true),
  requiredOption('option_a', true),
  requiredOption('option_b', true),
  extraOption('option_c'),
  extraOption('option_d'),
  correctAnswer(true),
  body().custom((value) => {
    if (!Object.keys(value || {}).some((key) => FIELDS.includes(key))) {
      throw new Error(`send at least one of: ${FIELDS.join(', ')}`);
    }
    return true;
  }),
];

const listRules = [idParam, ...pageRules];
const idParams = [idParam, questionIdParam];

module.exports = { createRules, updateRules, listRules, idParams };