// Xu ly dang nhap
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

exports.login = async (req, res) => {
  try {
    const { tenDangNhap, matKhau } = req.body || {};
    if (!tenDangNhap || !matKhau) return res.status(400).json({ message: 'Vui lòng nhập tên đăng nhập và mật khẩu' });

    const [rows] = await db.query(
      `SELECT tk.maNV, tk.tenDangNhap, tk.matKhau, tk.vaiTro, nv.hoTen
       FROM TaiKhoan tk JOIN NhanVien nv ON tk.maNV = nv.maNV WHERE tk.tenDangNhap = ?`, [tenDangNhap]);
    const tk = rows[0];
    // Cung thong bao cho ca "sai ten" va "sai mat khau" de khong lo thong tin tai khoan
    if (!tk || !(await bcrypt.compare(matKhau, tk.matKhau)))
      return res.status(401).json({ message: 'Sai tên đăng nhập hoặc mật khẩu' });

    const token = jwt.sign({ maNV: tk.maNV, vaiTro: tk.vaiTro, hoTen: tk.hoTen },
      process.env.JWT_SECRET || 'dev_secret', { expiresIn: '8h' });
    res.json({ token, user: { maNV: tk.maNV, hoTen: tk.hoTen, vaiTro: tk.vaiTro } });
  } catch (e) {
    console.error('[login]', e);
    res.status(500).json({ message: 'Lỗi máy chủ' });
  }
};
