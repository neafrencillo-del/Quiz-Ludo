const { Router } = require('express');
const sessionController = require('../controllers/session.controller');
const playerController = require('../controllers/player.controller');
const rules = require('../validators/session.validator');
const validate = require('../middlewares/validate');
const requireUser = require('../middlewares/require-user');

const router = Router();

router.post('/', requireUser('HOST', 'ADMIN'), rules.createRules, validate, sessionController.create);
router.get('/:code', rules.codeParam, validate, sessionController.get);
router.patch('/:code', requireUser('HOST', 'ADMIN'), rules.statusRules, validate, sessionController.changeStatus);

router.post('/:code/players', requireUser(), rules.joinRules, validate, playerController.join);
router.get('/:code/players', rules.codeParam, validate, playerController.list);

// Playing
router.get('/:code/question', requireUser(), rules.codeParam, validate, sessionController.currentQuestion);
router.post('/:code/answers', requireUser(), rules.answerRules, validate, sessionController.answer);
router.get('/:code/leaderboard', requireUser(), rules.leaderboardRules, validate, sessionController.leaderboard);

module.exports = router;
