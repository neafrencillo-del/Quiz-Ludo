const { Router } = require('express');
const requireUser = require('../middlewares/require-user');
const validate = require('../middlewares/validate');
const validator = require('../validators/question-sets.validator');
const controller = require('../controllers/question-sets.controller');

const router = Router();

router.use(requireUser('HOST', 'ADMIN'));
router.get('/', validator.noBody, validate, controller.list);
router.get('/:setId', validator.byId, validate, controller.get);
router.post('/', validator.createQuestionSet, validate, controller.create);
router.patch('/:setId', validator.updateQuestionSet, validate, controller.update);
router.delete('/:setId', validator.byId, validate, controller.remove);

module.exports = router;
