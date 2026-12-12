// Hub Contract rule 7: the Library Game Hub reads finished games here.
const { Router } = require('express');
const hubKey = require('../middlewares/hub-key');
const validate = require('../middlewares/validate');
const { checkExact } = require('express-validator');
const validator = require('../validators/results.validator');
const controller = require('../controllers/results.controller');

const router = Router();

router.get('/', hubKey, validator.since, checkExact([], { locations: ['body'] }), validate, controller.getResults);

module.exports = router;
