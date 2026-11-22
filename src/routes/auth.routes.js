const { Router } = require('express');
const rules = require('../validators/auth.validator');
const validate = require('../middlewares/validate');
const requireUser = require('../middlewares/require-user');
const controller = require('../controllers/auth.controller');

const router = Router();

router.post('/register', rules.register, validate, controller.register);
router.post('/login', rules.login, validate, controller.login);
router.get('/me', requireUser(), controller.me);

module.exports = router;