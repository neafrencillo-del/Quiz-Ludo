const { Router } = require('express');
const requireUser = require('../middlewares/require-user');
const validate = require('../middlewares/validate');
const validator = require('../validators/game-sessions.validator');
const controller = require('../controllers/game-sessions.controller');

const router = Router();

router.get('/code/:joinCode', requireUser(), validator.byJoinPin, validate, controller.getByJoinCode);
router.post('/join', requireUser(), validator.join, validate, controller.join);
router.use(requireUser('HOST', 'ADMIN'));
router.get('/', validator.noBody, validate, controller.list);
router.get('/:sessionId', validator.byId, validate, controller.get);
router.post('/', validator.createSession, validate, controller.create);
router.patch('/:sessionId', validator.updateStatus, validate, controller.updateStatus);

module.exports = router;
