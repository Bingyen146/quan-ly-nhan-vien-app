const router = require('express').Router();
const c = require('../controllers/nghiPhepController');
const { requireAuth, requireRole } = require('../middleware/auth');

router.use(requireAuth);
router.get('/', c.list);
router.post('/', c.create);
router.put('/:id/duyet', requireRole('QuanLy'), c.duyet);
module.exports = router;
