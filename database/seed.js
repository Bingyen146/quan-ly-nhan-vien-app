// Chay: node database/seed.js  (sau khi da chay schema.sql)
// Tao du lieu mau, mat khau duoc bam bang bcrypt.
require('../backend/node_modules/dotenv').config({ path: __dirname + '/../backend/.env' });
const mysql = require('../backend/node_modules/mysql2/promise');
const bcrypt = require('../backend/node_modules/bcryptjs');

(async () => {
  const db = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'QuanLyNhanVien',
  });
  await db.query('SET FOREIGN_KEY_CHECKS=0');
  for (const t of ['PhanCong', 'DuAn', 'BangLuong', 'NghiPhep', 'ChamCong', 'TaiKhoan', 'NhanVien', 'ChucVu', 'PhongBan'])
    await db.query(`TRUNCATE TABLE ${t}`);
  await db.query('SET FOREIGN_KEY_CHECKS=1');

  await db.query("INSERT INTO PhongBan (tenPB, moTa) VALUES ('Phòng Nhân sự','Quản lý nhân sự'),('Phòng Kế toán','Tài chính - kế toán'),('Phòng Kỹ thuật','Phát triển phần mềm')");
  await db.query("INSERT INTO ChucVu (tenCV, phuCap) VALUES ('Nhân viên',0),('Trưởng nhóm',1000000),('Trưởng phòng',2000000)");
  await db.query(`INSERT INTO NhanVien (hoTen, ngaySinh, gioiTinh, sdt, email, ngayVaoLam, luongCoBan, maPB, maCV) VALUES
    ('Nguyễn Nhật An','2003-05-12','Nam','0901234567','an@congty.vn','2024-03-01',12000000,1,3),
    ('Trần Thị Bình','2001-08-20','Nu','0902345678','binh@congty.vn','2024-06-15',9000000,2,1),
    ('Lê Văn Cường','2000-11-02','Nam','0903456789','cuong@congty.vn','2025-01-10',10000000,3,2)`);
  const hash = await bcrypt.hash('123456', 10);
  await db.query('INSERT INTO TaiKhoan (maNV, tenDangNhap, matKhau, vaiTro) VALUES (1,?,?,?),(2,?,?,?),(3,?,?,?)',
    ['an', hash, 'QuanLy', 'binh', hash, 'NhanVien', 'cuong', hash, 'NhanVien']);
  await db.query(`INSERT INTO NghiPhep (maNV, tuNgay, denNgay, lyDo, trangThai) VALUES
    (2,'2026-10-05','2026-10-06','Việc gia đình','Da duyet'),
    (2,'2026-09-20','2026-09-20','Khám sức khỏe','Tu choi')`);
  console.log('Seed xong. Tai khoan: an/123456 (QuanLy), binh/123456, cuong/123456 (NhanVien)');
  await db.end();
})().catch(e => { console.error(e); process.exit(1); });
