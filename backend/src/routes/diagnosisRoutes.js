const router = require('express').Router();
const controller = require('../controllers/diagnosisController');
const auth = require('../middlewares/authMiddleware');

router.post('/', controller.diagnose);
router.get('/histories', auth, controller.histories);
router.get('/histories/:id', auth, controller.detail);

module.exports = router;
