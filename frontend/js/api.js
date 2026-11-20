// Ham dung chung: goi API co kem token, kiem tra dang nhap
const API = '/api';

function getUser() {
  try { return JSON.parse(localStorage.getItem('user')); } catch (e) { return null; }
}

function requireLogin() {
  if (!localStorage.getItem('token')) { location.href = 'index.html'; return false; }
  return true;
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  location.href = 'index.html';
}

async function api(path, options = {}) {
  const res = await fetch(API + path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + (localStorage.getItem('token') || ''),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== '/auth/login') { logout(); return; } // het han phien -> ve trang dang nhap
  if (!res.ok) throw new Error(data.message || 'Có lỗi xảy ra');
  return data;
}

function showMsg(el, text, ok) {
  el.textContent = text;
  el.className = 'msg ' + (ok ? 'ok' : 'err');
}

function fmtDate(s) { // 'YYYY-MM-DD' -> 'DD/MM/YYYY'
  if (!s) return '';
  const [y, m, d] = String(s).slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
}

const TRANG_THAI = {
  'Cho duyet': ['wait', 'Chờ duyệt'],
  'Da duyet': ['ok', 'Đã duyệt'],
  'Tu choi': ['no', 'Từ chối'],
};

function esc(s) { // chong XSS khi chen du lieu vao innerHTML
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function renderHeader() {
  const u = getUser();
  const el = document.getElementById('userBox');
  if (u && el) el.innerHTML = `Xin chào, ${esc(u.hoTen)} (NV${String(u.maNV).padStart(3, '0')}) <button class="logout" onclick="logout()">Đăng xuất</button>`;
}
