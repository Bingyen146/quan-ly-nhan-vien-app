const test = require('node:test');
const assert = require('node:assert');
const BASE = process.env.BASE || 'http://localhost:3000/api';

async function call(method, path, body, token) {
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: await res.json().catch(() => ({})) };
}
const login = async (u, p = '123456') => (await call('POST', '/auth/login', { tenDangNhap: u, matKhau: p })).data.token;

let ql, nv;
test.before(async () => { ql = await login('an'); nv = await login('binh'); });

test('TC-01 Đăng nhập đúng -> 200 và có token', async () => {
  const r = await call('POST', '/auth/login', { tenDangNhap: 'an', matKhau: '123456' });
  assert.strictEqual(r.status, 200); assert.ok(r.data.token); assert.strictEqual(r.data.user.vaiTro, 'QuanLy');
});
test('TC-02 Đăng nhập sai mật khẩu -> 401', async () => {
  const r = await call('POST', '/auth/login', { tenDangNhap: 'an', matKhau: 'sai' });
  assert.strictEqual(r.status, 401); assert.match(r.data.message, /Sai tên đăng nhập hoặc mật khẩu/);
});
test('TC-03 Đăng nhập để trống -> 400', async () => {
  const r = await call('POST', '/auth/login', { tenDangNhap: '', matKhau: '' });
  assert.strictEqual(r.status, 400);
});
test("TC-04 Đăng nhập kiểu SQL injection (' OR '1'='1) -> bị từ chối", async () => {
  const r = await call('POST', '/auth/login', { tenDangNhap: "' OR '1'='1", matKhau: "' OR '1'='1" });
  assert.strictEqual(r.status, 401);
});
test('TC-05 Gọi API khi chưa đăng nhập -> 401', async () => {
  const r = await call('GET', '/nhanvien');
  assert.strictEqual(r.status, 401);
});
test('TC-06 Nhân viên thường xem danh sách nhân viên -> 403', async () => {
  const r = await call('GET', '/nhanvien', null, nv);
  assert.strictEqual(r.status, 403);
});
test('TC-07 Quản lý xem danh sách nhân viên -> 200, có dữ liệu', async () => {
  const r = await call('GET', '/nhanvien', null, ql);
  assert.strictEqual(r.status, 200); assert.ok(r.data.length >= 3);
});
let newId;
test('TC-08 Thêm nhân viên hợp lệ -> 201', async () => {
  const r = await call('POST', '/nhanvien', { hoTen: 'Phạm Test', luongCoBan: 8000000, email: 'test@congty.vn', sdt: '0911222333', maPB: 1, maCV: 1 }, ql);
  assert.strictEqual(r.status, 201); newId = r.data.maNV; assert.strictEqual(r.data.tenPB, 'Phòng Nhân sự');
});
test('TC-09 Thêm nhân viên thiếu họ tên -> 400', async () => {
  const r = await call('POST', '/nhanvien', { hoTen: '  ', luongCoBan: 1000 }, ql);
  assert.strictEqual(r.status, 400);
});
test('TC-10 Thêm nhân viên lương âm -> 400', async () => {
  const r = await call('POST', '/nhanvien', { hoTen: 'A', luongCoBan: -5 }, ql);
  assert.strictEqual(r.status, 400);
});
test('TC-11 Thêm nhân viên email sai định dạng -> 400', async () => {
  const r = await call('POST', '/nhanvien', { hoTen: 'A', luongCoBan: 1, email: 'abc' }, ql);
  assert.strictEqual(r.status, 400);
});
test('TC-12 Thêm nhân viên với phòng ban không tồn tại -> 400', async () => {
  const r = await call('POST', '/nhanvien', { hoTen: 'A', luongCoBan: 1, maPB: 999 }, ql);
  assert.strictEqual(r.status, 400);
});
test('TC-13 Cập nhật nhân viên -> 200 và dữ liệu đổi', async () => {
  const r = await call('PUT', '/nhanvien/' + newId, { hoTen: 'Phạm Test Sửa', luongCoBan: 9000000, maPB: 2, maCV: 2 }, ql);
  assert.strictEqual(r.status, 200); assert.strictEqual(r.data.hoTen, 'Phạm Test Sửa'); assert.strictEqual(r.data.tenPB, 'Phòng Kế toán');
});
test('TC-14 Tìm kiếm theo tên -> chỉ trả kết quả khớp', async () => {
  const r = await call('GET', '/nhanvien?q=' + encodeURIComponent('Test Sửa'), null, ql);
  assert.strictEqual(r.data.length, 1);
});
test('TC-15 Xóa nhân viên mới tạo -> 200', async () => {
  const r = await call('DELETE', '/nhanvien/' + newId, null, ql);
  assert.strictEqual(r.status, 200);
});
test('TC-16 Xóa nhân viên đã có tài khoản/đơn nghỉ -> 409 (ràng buộc khóa ngoại)', async () => {
  const r = await call('DELETE', '/nhanvien/2', null, ql);
  assert.strictEqual(r.status, 409);
});
let donId;
test('TC-17 Nhân viên gửi đơn nghỉ phép hợp lệ -> 201, trạng thái Chờ duyệt', async () => {
  const r = await call('POST', '/nghiphep', { tuNgay: '2026-12-01', denNgay: '2026-12-02', lyDo: 'Việc riêng' }, nv);
  assert.strictEqual(r.status, 201); assert.strictEqual(r.data.trangThai, 'Cho duyet'); donId = r.data.maDon;
});
test('TC-18 Gửi đơn có Đến ngày trước Từ ngày -> 400', async () => {
  const r = await call('POST', '/nghiphep', { tuNgay: '2026-12-10', denNgay: '2026-12-05' }, nv);
  assert.strictEqual(r.status, 400);
});
test('TC-19 Gửi đơn trùng khoảng thời gian đã có -> 409', async () => {
  const r = await call('POST', '/nghiphep', { tuNgay: '2026-12-02', denNgay: '2026-12-03' }, nv);
  assert.strictEqual(r.status, 409);
});
test('TC-20 Nhân viên thường duyệt đơn -> 403', async () => {
  const r = await call('PUT', `/nghiphep/${donId}/duyet`, { trangThai: 'Da duyet' }, nv);
  assert.strictEqual(r.status, 403);
});
test('TC-21 Quản lý duyệt đơn -> 200, trạng thái Đã duyệt', async () => {
  const r = await call('PUT', `/nghiphep/${donId}/duyet`, { trangThai: 'Da duyet' }, ql);
  assert.strictEqual(r.status, 200); assert.strictEqual(r.data.trangThai, 'Da duyet');
});
test('TC-22 Duyệt lại đơn đã xử lý -> 409', async () => {
  const r = await call('PUT', `/nghiphep/${donId}/duyet`, { trangThai: 'Tu choi' }, ql);
  assert.strictEqual(r.status, 409);
});
test('TC-23 Nhân viên chỉ thấy đơn của mình', async () => {
  const r = await call('GET', '/nghiphep', null, nv);
  assert.ok(r.data.every(d => d.maNV === 2));
});
test('TC-24 Nhân viên xem hồ sơ của người khác -> 403', async () => {
  const r = await call('GET', '/nhanvien/1', null, nv);
  assert.strictEqual(r.status, 403);
});
test('TC-25 Token giả -> 401', async () => {
  const r = await call('GET', '/nghiphep', null, 'abc.def.ghi');
  assert.strictEqual(r.status, 401);
});

// ---- Test hồi quy cho các lỗi đã sửa (xem Bug Report) ----
test('TC-26 [BUG-01] Họ tên dài 150 ký tự -> 400 (không phải 500)', async () => {
  const r = await call('POST', '/nhanvien', { hoTen: 'a'.repeat(150), luongCoBan: 1 }, ql);
  assert.strictEqual(r.status, 400);
});
test('TC-27 [BUG-02] Lương cơ bản quá lớn -> 400 (không phải 500)', async () => {
  const r = await call('POST', '/nhanvien', { hoTen: 'X', luongCoBan: 99999999999999 }, ql);
  assert.strictEqual(r.status, 400);
});
test('TC-28 [BUG-03] Ngày không tồn tại 2026-02-30 -> 400 (không phải 500)', async () => {
  const r = await call('POST', '/nghiphep', { tuNgay: '2026-02-30', denNgay: '2026-02-30' }, nv);
  assert.strictEqual(r.status, 400);
});
test('TC-29 [BUG-04] JSON sai định dạng -> 400 dạng JSON, không lộ stack trace', async () => {
  const res = await fetch(BASE + '/nhanvien', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + ql }, body: '{bad' });
  const text = await res.text();
  assert.strictEqual(res.status, 400); assert.ok(!text.includes('node_modules'));
});
test('TC-30 [BUG-05] Gửi đơn cho ngày đã qua (2020) -> 400 (không phải 201)', async () => {
  const r = await call('POST', '/nghiphep', { tuNgay: '2020-01-01', denNgay: '2020-01-02' }, nv);
  assert.strictEqual(r.status, 400);
});
