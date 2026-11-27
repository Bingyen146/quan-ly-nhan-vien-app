// Model NghiPhep - cac truy van bang NghiPhep
const db = require('../config/db');

const SELECT = `SELECT np.maDon, np.maNV, nv.hoTen, np.tuNgay, np.denNgay, np.lyDo, np.trangThai
  FROM NghiPhep np JOIN NhanVien nv ON np.maNV = nv.maNV`;

exports.findAll = async () => (await db.query(`${SELECT} ORDER BY np.maDon DESC`))[0];
exports.findByNV = async (maNV) => (await db.query(`${SELECT} WHERE np.maNV = ? ORDER BY np.maDon DESC`, [maNV]))[0];
exports.findById = async (id) => (await db.query(`${SELECT} WHERE np.maDon = ?`, [id]))[0][0];
exports.overlap = async (maNV, tuNgay, denNgay) => {
  const [rows] = await db.query(
    `SELECT maDon FROM NghiPhep WHERE maNV = ? AND trangThai <> 'Tu choi' AND tuNgay <= ? AND denNgay >= ?`,
    [maNV, denNgay, tuNgay]);
  return rows.length > 0;
};
exports.create = async (d) => {
  const [r] = await db.query(
    `INSERT INTO NghiPhep (maNV, tuNgay, denNgay, lyDo, trangThai) VALUES (?,?,?,?, 'Cho duyet')`,
    [d.maNV, d.tuNgay, d.denNgay, d.lyDo || null]);
  return r.insertId;
};
exports.setStatus = async (id, trangThai) =>
  (await db.query('UPDATE NghiPhep SET trangThai = ? WHERE maDon = ?', [trangThai, id]))[0].affectedRows;
