const router = require('express').Router();
const c = require('../controllers/nhanVienController');
const { requireAuth, requireRole } = require('../middleware/auth');

router.use(requireAuth);
router.get('/phongban', c.phongBan);
router.get('/chucvu', c.chucVu);
router.get('/', requireRole('QuanLy'), c.list);
router.get('/:id', (req, res, next) => {
  // Nhan vien chi duoc xem ho so cua chinh minh
  if (req.user.vaiTro !== 'QuanLy' && String(req.user.maNV) !== req.params.id)
    return res.status(403).json({ message: 'Không có quyền thực hiện' });
  next();
}, c.get);
router.post('/', requireRole('QuanLy'), c.create);
router.put('/:id', requireRole('QuanLy'), c.update);
router.delete('/:id', requireRole('QuanLy'), c.remove);
module.exports = router;
