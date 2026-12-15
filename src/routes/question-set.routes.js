const { Router } = require('express');
const controller = require('../controllers/question-set.controller');
const rules = require('../validators/question-set.validator');
const validate = require('../middlewares/validate');
const requireUser = require('../middlewares/require-user');
const uploadCover = require('../middlewares/upload-cover');
const questionSetService = require('../services/question-set.service');

const router = Router();

router.use(requireUser('HOST', 'ADMIN')); // every endpoint in this file is guarded for hosts/admins

router.get('/', rules.listRules, validate, controller.list);
router.post('/', rules.createRules, validate, controller.create);
router.get('/:id', rules.readRules, validate, controller.get);
router.patch('/:id', rules.updateRules, validate, controller.update);
router.delete('/:id', rules.idParam, validate, controller.remove);

// Questions and choices, under their question set.
router.get('/:id/questions', rules.questionListRules, validate, controller.listQuestions);
router.post('/:id/questions', rules.questionCreateRules, validate, controller.createQuestion);
router.patch('/:id/questions/:questionId', rules.questionUpdateRules, validate, controller.updateQuestion);
router.delete('/:id/questions/:questionId', rules.questionIdRules, validate, controller.removeQuestion);

// Cover picture: only the owner may upload, and that is checked BEFORE the file is saved.
async function mustOwn(req, res, next) {
  await questionSetService.assertOwnedBy(req.params.id, req.user);
  next();
}
router.put('/:id/cover', rules.idParam, validate, mustOwn, uploadCover, controller.uploadCover);

module.exports = router;
