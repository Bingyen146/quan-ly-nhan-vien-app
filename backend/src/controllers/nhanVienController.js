// Xu ly nghiep vu Ho so nhan vien (CRUD)
const NhanVien = require('../models/NhanVien');
const db = require('../config/db');

function validate(d) {
  if (!d.hoTen || !String(d.hoTen).trim()) return 'Họ và tên là bắt buộc';
  if (String(d.hoTen).length > 100) return 'Họ và tên tối đa 100 ký tự';
  if (d.luongCoBan === undefined || d.luongCoBan === '' || isNaN(Number(d.luongCoBan)) || Number(d.luongCoBan) < 0)
    return 'Lương cơ bản phải là số không âm';
  if (Number(d.luongCoBan) > 9999999999) return 'Lương cơ bản quá lớn (tối đa 9.999.999.999)';
  if (d.gioiTinh && !['Nam', 'Nu'].includes(d.gioiTinh)) return 'Giới tính không hợp lệ';
  if (d.email && String(d.email).length > 100) return 'Email tối đa 100 ký tự';
  if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) return 'Email không hợp lệ';
  if (d.sdt && !/^[0-9]{9,11}$/.test(d.sdt)) return 'Số điện thoại phải gồm 9-11 chữ số';
  return null;
}

exports.list = async (req, res) => {
  try { res.json(await NhanVien.findAll(req.query.q)); }
  catch (e) { console.error(e); res.status(500).json({ message: 'Lỗi máy chủ' }); }
};
exports.get = async (req, res) => {
  try {
    const nv = await NhanVien.findById(req.params.id);
    if (!nv) return res.status(404).json({ message: 'Không tìm thấy nhân viên' });
    res.json(nv);
  } catch (e) { console.error(e); res.status(500).json({ message: 'Lỗi máy chủ' }); }
};
exports.create = async (req, res) => {
  try {
    const err = validate(req.body);
    if (err) return res.status(400).json({ message: err });
    const id = await NhanVien.create(req.body);
    res.status(201).json(await NhanVien.findById(id));
  } catch (e) {
    console.error(e);
    if (e.code === 'ER_NO_REFERENCED_ROW_2') return res.status(400).json({ message: 'Phòng ban hoặc chức vụ không tồn tại' });
    res.status(500).json({ message: 'Lỗi máy chủ' });
  }
};
exports.update = async (req, res) => {
  try {
    const err = validate(req.body);
    if (err) return res.status(400).json({ message: err });
    const n = await NhanVien.update(req.params.id, req.body);
    if (!n) return res.status(404).json({ message: 'Không tìm thấy nhân viên' });
    res.json(await NhanVien.findById(req.params.id));
  } catch (e) {
    console.error(e);
    if (e.code === 'ER_NO_REFERENCED_ROW_2') return res.status(400).json({ message: 'Phòng ban hoặc chức vụ không tồn tại' });
    res.status(500).json({ message: 'Lỗi máy chủ' });
  }
};
exports.remove = async (req, res) => {
  try {
    const n = await NhanVien.remove(req.params.id);
    if (!n) return res.status(404).json({ message: 'Không tìm thấy nhân viên' });
    res.json({ message: 'Đã xóa nhân viên' });
  } catch (e) {
    console.error(e);
    if (e.code === 'ER_ROW_IS_REFERENCED_2')
      return res.status(409).json({ message: 'Không thể xóa: nhân viên còn dữ liệu liên quan (tài khoản, chấm công, nghỉ phép...)' });
    res.status(500).json({ message: 'Lỗi máy chủ' });
  }
};
exports.phongBan = async (req, res) => res.json((await db.query('SELECT maPB, tenPB FROM PhongBan ORDER BY maPB'))[0]);
exports.chucVu = async (req, res) => res.json((await db.query('SELECT maCV, tenCV FROM ChucVu ORDER BY maCV'))[0]);
