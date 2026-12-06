const { param } = require('express-validator');
const { roleRules } = require('./auth.validator');

const idParam = [param('id').isInt({ min: 1 }).withMessage('id must be a whole number from 1').toInt()];

module.exports = { idParam, roleRules };