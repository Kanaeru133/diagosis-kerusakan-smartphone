const router = require('express').Router();
const controller = require('../controllers/expertRuleController');
const auth = require('../middlewares/authMiddleware');

router.get('/', auth, controller.index);
router.get('/:id', auth, controller.show);
router.post('/', auth, controller.store);
router.put('/:id', auth, controller.update);
router.delete('/:id', auth, controller.destroy);

module.exports = router;
