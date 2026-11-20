// Model NhanVien - cac truy van bang NhanVien
const db = require('../config/db');

const SELECT = `SELECT nv.maNV, nv.hoTen, nv.ngaySinh, nv.gioiTinh, nv.sdt, nv.email, nv.ngayVaoLam,
  nv.luongCoBan, nv.maPB, pb.tenPB, nv.maCV, cv.tenCV
  FROM NhanVien nv LEFT JOIN PhongBan pb ON nv.maPB = pb.maPB LEFT JOIN ChucVu cv ON nv.maCV = cv.maCV`;

exports.findAll = async (keyword) => {
  if (keyword) {
    const [rows] = await db.query(`${SELECT} WHERE nv.hoTen LIKE ? OR nv.email LIKE ? ORDER BY nv.maNV`, [`%${keyword}%`, `%${keyword}%`]);
    return rows;
  }
  const [rows] = await db.query(`${SELECT} ORDER BY nv.maNV`);
  return rows;
};
exports.findById = async (id) => {
  const [rows] = await db.query(`${SELECT} WHERE nv.maNV = ?`, [id]);
  return rows[0];
};
exports.create = async (d) => {
  const [r] = await db.query(
    `INSERT INTO NhanVien (hoTen, ngaySinh, gioiTinh, sdt, email, ngayVaoLam, luongCoBan, maPB, maCV) VALUES (?,?,?,?,?,?,?,?,?)`,
    [d.hoTen, d.ngaySinh || null, d.gioiTinh || null, d.sdt || null, d.email || null, d.ngayVaoLam || null, d.luongCoBan, d.maPB || null, d.maCV || null]);
  return r.insertId;
};
exports.update = async (id, d) => {
  const [r] = await db.query(
    `UPDATE NhanVien SET hoTen=?, ngaySinh=?, gioiTinh=?, sdt=?, email=?, ngayVaoLam=?, luongCoBan=?, maPB=?, maCV=? WHERE maNV=?`,
    [d.hoTen, d.ngaySinh || null, d.gioiTinh || null, d.sdt || null, d.email || null, d.ngayVaoLam || null, d.luongCoBan, d.maPB || null, d.maCV || null, id]);
  return r.affectedRows;
};
exports.remove = async (id) => {
  const [r] = await db.query('DELETE FROM NhanVien WHERE maNV = ?', [id]);
  return r.affectedRows;
};
