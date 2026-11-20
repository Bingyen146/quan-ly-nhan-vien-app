// Man hinh Ho so nhan vien: danh sach, them, sua, xoa, tim kiem
if (!requireLogin()) throw new Error('chua dang nhap');
const user = getUser();
if (user.vaiTro !== 'QuanLy') location.href = 'nghi-phep.html'; // chi quan ly duoc vao
renderHeader();
document.getElementById('navNV').classList.add('active');

const form = document.getElementById('nvForm');
const msg = document.getElementById('msg');
let danhSach = [];

async function loadOptions() {
  const [pb, cv] = await Promise.all([api('/nhanvien/phongban'), api('/nhanvien/chucvu')]);
  pb.forEach(p => form.maPB.insertAdjacentHTML('beforeend', `<option value="${p.maPB}">${esc(p.tenPB)}</option>`));
  cv.forEach(c => form.maCV.insertAdjacentHTML('beforeend', `<option value="${c.maCV}">${esc(c.tenCV)}</option>`));
}

async function loadList() {
  const q = document.getElementById('search').value.trim();
  danhSach = await api('/nhanvien' + (q ? '?q=' + encodeURIComponent(q) : ''));
  document.getElementById('rows').innerHTML = danhSach.map(n => `
    <tr><td>NV${String(n.maNV).padStart(3, '0')}</td><td>${esc(n.hoTen)}</td><td>${esc(n.tenPB || '')}</td>
    <td>${esc(n.tenCV || '')}</td><td>${Number(n.luongCoBan).toLocaleString('vi-VN')}</td>
    <td><button class="link-btn" onclick="sua(${n.maNV})">Sửa</button><button class="link-btn danger" onclick="xoa(${n.maNV})">Xóa</button></td></tr>`).join('')
    || '<tr><td colspan="6">Không có nhân viên nào</td></tr>';
}

function reset() {
  form.reset();
  form.maNV.value = '';
  document.getElementById('formTitle').textContent = 'Thêm nhân viên mới';
}

window.sua = (id) => {
  const n = danhSach.find(x => x.maNV === id);
  form.maNV.value = n.maNV;
  form.hoTen.value = n.hoTen; form.ngaySinh.value = n.ngaySinh || ''; form.sdt.value = n.sdt || '';
  form.email.value = n.email || ''; form.ngayVaoLam.value = n.ngayVaoLam || '';
  form.luongCoBan.value = n.luongCoBan; form.maPB.value = n.maPB || ''; form.maCV.value = n.maCV || '';
  form.gioiTinh.value = n.gioiTinh || 'Nam';
  document.getElementById('formTitle').textContent = 'Cập nhật hồ sơ NV' + String(n.maNV).padStart(3, '0');
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

window.xoa = async (id) => {
  if (!confirm('Bạn chắc chắn muốn xóa nhân viên này?')) return;
  try { await api('/nhanvien/' + id, { method: 'DELETE' }); showMsg(msg, 'Đã xóa nhân viên', true); await loadList(); }
  catch (e) { showMsg(msg, e.message, false); }
};

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const body = {
    hoTen: form.hoTen.value.trim(), ngaySinh: form.ngaySinh.value, gioiTinh: form.gioiTinh.value,
    sdt: form.sdt.value.trim(), email: form.email.value.trim(), ngayVaoLam: form.ngayVaoLam.value,
    luongCoBan: form.luongCoBan.value, maPB: form.maPB.value, maCV: form.maCV.value,
  };
  const id = form.maNV.value;
  try {
    await api(id ? '/nhanvien/' + id : '/nhanvien', { method: id ? 'PUT' : 'POST', body });
    showMsg(msg, id ? 'Đã cập nhật hồ sơ nhân viên' : 'Đã lưu hồ sơ nhân viên', true);
    reset(); await loadList();
  } catch (err) { showMsg(msg, err.message, false); }
});

document.getElementById('btnHuy').addEventListener('click', reset);
document.getElementById('search').addEventListener('input', () => loadList());
loadOptions().then(loadList).catch(e => showMsg(msg, e.message, false));
