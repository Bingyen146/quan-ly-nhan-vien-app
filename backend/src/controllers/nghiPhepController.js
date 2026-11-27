// Xu ly nghiep vu Nghi phep: gui don, xem don, duyet/tu choi
const NghiPhep = require('../models/NghiPhep');

// Kiem tra ngay co that khong (vd 2026-02-30 la khong hop le)
function isRealDate(s) {
  const d = new Date(s + 'T00:00:00Z');
  return !isNaN(d) && d.toISOString().slice(0, 10) === s;
}

exports.list = async (req, res) => {
  try {
    // Quan ly xem tat ca don; nhan vien chi xem don cua minh
    const rows = req.user.vaiTro === 'QuanLy' ? await NghiPhep.findAll() : await NghiPhep.findByNV(req.user.maNV);
    res.json(rows);
  } catch (e) { console.error(e); res.status(500).json({ message: 'Lỗi máy chủ' }); }
};

exports.create = async (req, res) => {
  try {
    const { tuNgay, denNgay, lyDo } = req.body || {};
    if (!tuNgay || !denNgay) return res.status(400).json({ message: 'Vui lòng chọn Từ ngày và Đến ngày' });
    if (!/^\d{4}-\d{2}-\d{2}$/.test(tuNgay) || !/^\d{4}-\d{2}-\d{2}$/.test(denNgay))
      return res.status(400).json({ message: 'Ngày không đúng định dạng' });
    if (!isRealDate(tuNgay) || !isRealDate(denNgay)) return res.status(400).json({ message: 'Ngày không tồn tại trong lịch' });
    if (lyDo && String(lyDo).length > 255) return res.status(400).json({ message: 'Lý do tối đa 255 ký tự' });
    if (denNgay < tuNgay) return res.status(400).json({ message: 'Đến ngày phải sau hoặc bằng Từ ngày' });
    // BUG-05: khong cho gui don cho ngay da qua (so sanh theo gio dia phuong)
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    if (tuNgay < today) return res.status(400).json({ message: 'Không thể xin nghỉ cho ngày đã qua' });
    // maNV lay tu token, khong tin du lieu client gui len
    const maNV = req.user.maNV;
    if (await NghiPhep.overlap(maNV, tuNgay, denNgay))
      return res.status(409).json({ message: 'Khoảng thời gian này trùng với một đơn nghỉ phép khác' });
    const id = await NghiPhep.create({ maNV, tuNgay, denNgay, lyDo });
    res.status(201).json(await NghiPhep.findById(id));
  } catch (e) { console.error(e); res.status(500).json({ message: 'Lỗi máy chủ' }); }
};

exports.duyet = async (req, res) => {
  try {
    const { trangThai } = req.body || {};
    if (!['Da duyet', 'Tu choi'].includes(trangThai)) return res.status(400).json({ message: 'Trạng thái không hợp lệ' });
    const don = await NghiPhep.findById(req.params.id);
    if (!don) return res.status(404).json({ message: 'Không tìm thấy đơn' });
    if (don.trangThai !== 'Cho duyet') return res.status(409).json({ message: 'Đơn này đã được xử lý' });
    await NghiPhep.setStatus(req.params.id, trangThai);
    res.json(await NghiPhep.findById(req.params.id));
  } catch (e) { console.error(e); res.status(500).json({ message: 'Lỗi máy chủ' }); }
};
