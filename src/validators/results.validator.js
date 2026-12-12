const { query } = require('express-validator');

const since = [
  query('since')
    .optional()
    .isISO8601({ strict: true, strictSeparator: true })
    .withMessage('since must be an ISO 8601 date and time, for example 2026-10-20T00:00:00Z.'),
];

module.exports = { since };
