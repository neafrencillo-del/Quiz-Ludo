const { Router } = require('express');
const rules = require('../validators/user.validator');
const validate = require('../middlewares/validate');
const requireUser = require('../middlewares/require-user');
const controller = require('../controllers/user.controller');

const router = Router();

// The guard comes FIRST: a stranger or a player learns nothing about our rules.
router.use(requireUser('ADMIN'));

router.get('/', controller.list);
router.patch('/:id/role', rules.idParam, rules.roleRules, validate, controller.changeRole);

module.exports = router;