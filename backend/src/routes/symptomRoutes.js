const router = require('express').Router();
const controller = require('../controllers/symptomController');
const auth = require('../middlewares/authMiddleware');

router.get('/', controller.index);
router.get('/:id', controller.show);
router.post('/', auth, controller.store);
router.put('/:id', auth, controller.update);
router.delete('/:id', auth, controller.destroy);

module.exports = router;
