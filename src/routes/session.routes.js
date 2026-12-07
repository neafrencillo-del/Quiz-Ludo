const { Router } = require('express');
const sessionController = require('../controllers/session.controller');
const playerController = require('../controllers/player.controller');
const gameplayController = require('../controllers/gameplay.controller'); // New controller
const rules = require('../validators/session.validator');
const validate = require('../middlewares/validate');
const requireUser = require('../middlewares/require-user');

const router = Router();

// Session Management (Host / Admin)
router.post('/', requireUser('HOST', 'ADMIN'), rules.createRules, validate, sessionController.create);
router.get('/:code', rules.codeParam, validate, sessionController.get);
router.patch('/:code', requireUser('HOST', 'ADMIN'), rules.statusRules, validate, sessionController.changeStatus);

// Players Joining & Listing
router.post('/:code/players', requireUser(), rules.joinRules, validate, playerController.join);
router.get('/:code/players', rules.codeParam, validate, playerController.list);

// M3 Gameplay Endpoints
router.get('/:code/question', requireUser(), rules.codeParam, validate, gameplayController.getCurrentQuestion);
router.post('/:code/answers', requireUser(), rules.codeParam, validate, gameplayController.submitAnswer);
router.get('/:code/leaderboard', rules.codeParam, validate, gameplayController.getLeaderboard);

module.exports = router;