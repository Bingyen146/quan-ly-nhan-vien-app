// Xu ly form dang nhap (goi POST /api/auth/login)
if (localStorage.getItem('token')) location.href = 'nhan-vien.html';

document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const msg = document.getElementById('msg');
  try {
    const data = await api('/auth/login', {
      method: 'POST',
      body: { tenDangNhap: e.target.tenDangNhap.value.trim(), matKhau: e.target.matKhau.value },
    });
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    location.href = data.user.vaiTro === 'QuanLy' ? 'nhan-vien.html' : 'nghi-phep.html';
  } catch (err) {
    showMsg(msg, err.message, false);
  }
});
