# Quản lý nhân viên

Ứng dụng web quản lý nhân viên (Case Study 5). Gồm: đăng nhập, quản lý hồ sơ nhân viên (thêm/sửa/xóa/tìm kiếm), xin nghỉ phép và duyệt đơn.

**Tech stack:** HTML/CSS/JavaScript thuần (frontend) · Node.js + Express (backend) · MySQL (database) · JWT + bcrypt (xác thực)

## Cài đặt

1. Cài Node.js (>= 18) và MySQL (hoặc XAMPP).
2. Tạo database và bảng: mở MySQL Workbench / phpMyAdmin chạy file `database/schema.sql`
   (hoặc `mysql -u root -p < database/schema.sql`).
3. Cấu hình kết nối:
   ```
   cd backend
   cp .env.example .env     # rồi sửa DB_PASSWORD, JWT_SECRET trong .env
   npm install
   ```
4. Tạo dữ liệu mẫu: `npm run seed`
5. Chạy server: `npm start` rồi mở http://localhost:3000

## Tài khoản mẫu (mật khẩu: 123456)

| Tên đăng nhập | Vai trò |
|---|---|
| an | Quản lý (xem/sửa nhân viên, duyệt đơn) |
| binh, cuong | Nhân viên (gửi đơn nghỉ phép) |

## Chạy test

Server đang chạy ở cổng 3000, rồi: `cd backend && npm run seed && node --test ../tests/api.test.js`

## Cấu trúc

```
backend/   controllers (xử lý logic) · models (truy vấn DB) · routes (API) · middleware (JWT, phân quyền) · config (DB)
frontend/  index.html (đăng nhập) · nhan-vien.html · nghi-phep.html · css/ · js/
database/  schema.sql · seed.js
tests/     api.test.js
docs/      UML/ · Figma/ · screenshots/
```
