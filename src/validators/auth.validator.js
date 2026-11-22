// Rules for the /auth endpoints and the admin role change.
// Each export is a list of rules; validate.js stops the request with 400 if one fails.
const { body } = require('express-validator');

// bcrypt reads only the first 72 BYTES, so the limit is in bytes, not characters.
const within72Bytes = (value) => Buffer.byteLength(value, 'utf8') <= 72;

const register = [
  body('school_id')
    .isString().withMessage('school_id must be text')
    .trim()
    .matches(/^\d{4}-\d{4}$/).withMessage('school_id must look like 2099-0001'),
  body('full_name')
    .isString().withMessage('full_name must be text')
    .trim()
    .isLength({ min: 2, max: 100 }).withMessage('full_name must be 2 to 100 characters'),
  body('email')
    .isString().withMessage('email must be text')
    .trim()
    .isEmail().withMessage('email must be a valid email address')
    .isLength({ max: 255 }).withMessage('email must be at most 255 characters')
    .toLowerCase(),
  body('password')
    .isString().withMessage('password must be text')
    .isLength({ min: 8 }).withMessage('password must be at least 8 characters')
    .custom(within72Bytes).withMessage('password must be at most 72 characters')
    .matches(/[A-Za-z]/).withMessage('password needs at least one letter')
    .matches(/\d/).withMessage('password needs at least one number'),
  // No rule for "role" on purpose: matchedData(req) keeps only fields that have rules,
  // so a "role" sent in the body never reaches the service.
];

const login = [
  body('school_id').isString().withMessage('school_id is required and must be text').notEmpty().withMessage('school_id is required'),
  body('password').isString().withMessage('password is required and must be text').notEmpty().withMessage('password is required'),
];

const roleRules = [
  body('role').isIn(['PLAYER', 'HOST', 'ADMIN']).withMessage('role must be PLAYER, HOST or ADMIN'),
];

module.exports = { register, login, roleRules };