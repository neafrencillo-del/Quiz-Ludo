const { body, param, query } = require('express-validator');
const { pageRules, sortRules } = require('./list.validator');

const idParam = param('id')
  .isInt({ min: 1 }).withMessage('id must be a positive whole number')
  .toInt();

const questionIdParam = param('questionId')
  .isInt({ min: 1 }).withMessage('questionId must be a positive whole number')
  .toInt();

const title = () => body('title')
  .exists().withMessage('title is required')
  .bail()
  .isString().withMessage('title must be text')
  .bail()
  .trim()
  .isLength({ min: 3, max: 150 }).withMessage('title must be 3 to 150 characters long');

const subject = () => body('subject')
  .optional({ values: 'null' })
  .isString().withMessage('subject must be text')
  .bail()
  .trim()
  .isLength({ max: 60 }).withMessage('subject must be at most 60 characters long');

const isPublic = () => body('is_public')
  .optional()
  .isBoolean({ strict: true }).withMessage('is_public must be true or false');

const createRules = [title(), subject(), isPublic()];

const updateRules = [
  idParam,
  title().optional(),
  subject(),
  isPublic(),
  body().custom((value) => {
    const sent = Object.keys(value || {});
    if (!sent.some((key) => ['title', 'subject', 'is_public'].includes(key))) {
      throw new Error('send at least one of: title, subject, is_public');
    }
    return true;
  }),
];

// GET /question-sets?page=&limit=&sort=&order=&q=
const SORT_COLUMNS = ['set_id', 'title', 'subject', 'created_at'];
const listRules = [
  ...pageRules,
  ...sortRules(SORT_COLUMNS),
  query('q').optional().isString().withMessage('q must be text').bail().trim().isLength({ max: 100 }).withMessage('q must be at most 100 characters long'),
];

// GET /question-sets/:id?include=questions
const readRules = [
  idParam,
  query('include').optional().isIn(['questions']).withMessage('include may only be: questions'),
];

// ---- questions inside a set
const questionText = () => body('question_text')
  .exists().withMessage('question_text is required')
  .bail()
  .isString().withMessage('question_text must be text')
  .bail()
  .trim()
  .isLength({ min: 3, max: 500 }).withMessage('question_text must be 3 to 500 characters long');

const limits = () => [
  body('time_limit_seconds').optional().isInt({ min: 5, max: 120 }).withMessage('time_limit_seconds must be 5 to 120').toInt(),
  body('base_points').optional().isInt({ min: 1, max: 10000 }).withMessage('base_points must be 1 to 10000').toInt(),
];

// The one-correct-choice rule lives in question.service (assertOneCorrect); here only the shape is checked.
const choices = () => [
  body('choices').isArray({ min: 2, max: 4 }).withMessage('choices must be a list of 2 to 4 choices'),
  body('choices.*.choice_text')
    .isString().withMessage('every choice needs choice_text as text').bail()
    .trim()
    .isLength({ min: 1, max: 255 }).withMessage('choice_text must be 1 to 255 characters long'),
  body('choices.*.is_correct').isBoolean({ strict: true }).withMessage('every choice needs is_correct as true or false'),
];

const questionCreateRules = [idParam, questionText(), ...limits(), ...choices()];

const questionUpdateRules = [
  idParam,
  questionIdParam,
  questionText().optional(),
  ...limits(),
  body('choices').optional().isArray({ min: 2, max: 4 }).withMessage('choices must be a list of 2 to 4 choices'),
  body('choices.*.choice_text')
    .isString().withMessage('every choice needs choice_text as text').bail()
    .trim()
    .isLength({ min: 1, max: 255 }).withMessage('choice_text must be 1 to 255 characters long'),
  body('choices.*.is_correct').isBoolean({ strict: true }).withMessage('every choice needs is_correct as true or false'),
  body().custom((value) => {
    const sent = Object.keys(value || {});
    if (!sent.some((key) => ['question_text', 'time_limit_seconds', 'base_points', 'choices'].includes(key))) {
      throw new Error('send at least one of: question_text, time_limit_seconds, base_points, choices');
    }
    return true;
  }),
];

const questionIdRules = [idParam, questionIdParam];
const questionListRules = [idParam, ...pageRules];

module.exports = {
  idParam, createRules, updateRules, listRules, readRules,
  questionCreateRules, questionUpdateRules, questionIdRules, questionListRules,
};
