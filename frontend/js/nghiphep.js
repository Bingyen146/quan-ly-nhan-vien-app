// Man hinh Nghi phep: nhan vien gui don; quan ly xem tat ca va duyet
if (!requireLogin()) throw new Error('chua dang nhap');
const user = getUser();
renderHeader();
document.getElementById('navNP').classList.add('active');
if (user.vaiTro !== 'QuanLy') document.getElementById('navNV').style.display = 'none';

const form = document.getElementById('npForm');
const msg = document.getElementById('msg');
const isQL = user.vaiTro === 'QuanLy';
document.getElementById('nguoiGui').value = `NV${String(user.maNV).padStart(3, '0')} – ${user.hoTen}`;
document.getElementById('listTitle').textContent = isQL ? 'Tất cả đơn nghỉ phép' : 'Đơn đã gửi';
document.getElementById('thead').innerHTML =
  (isQL ? '<th>Nhân viên</th>' : '') + '<th>Từ ngày</th><th>Đến ngày</th><th>Lý do</th><th>Trạng thái</th>' + (isQL ? '<th></th>' : '');

async function loadList() {
  const rows = await api('/nghiphep');
  document.getElementById('rows').innerHTML = rows.map(r => {
    const [cls, label] = TRANG_THAI[r.trangThai] || ['wait', r.trangThai];
    const act = isQL && r.trangThai === 'Cho duyet'
      ? `<td><button class="link-btn" onclick="duyet(${r.maDon},'Da duyet')">Duyệt</button><button class="link-btn danger" onclick="duyet(${r.maDon},'Tu choi')">Từ chối</button></td>`
      : (isQL ? '<td></td>' : '');
    return `<tr>${isQL ? `<td>${esc(r.hoTen)}</td>` : ''}<td>${fmtDate(r.tuNgay)}</td><td>${fmtDate(r.denNgay)}</td>
      <td>${esc(r.lyDo)}</td><td><span class="badge ${cls}">${label}</span></td>${act}</tr>`;
  }).join('') || `<tr><td colspan="${isQL ? 6 : 4}">Chưa có đơn nào</td></tr>`;
}

window.duyet = async (id, trangThai) => {
  try { await api(`/nghiphep/${id}/duyet`, { method: 'PUT', body: { trangThai } }); showMsg(msg, 'Đã cập nhật đơn', true); await loadList(); }
  catch (e) { showMsg(msg, e.message, false); }
};

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    await api('/nghiphep', { method: 'POST', body: { tuNgay: form.tuNgay.value, denNgay: form.denNgay.value, lyDo: form.lyDo.value.trim() } });
    showMsg(msg, 'Gửi đơn thành công – trạng thái: Chờ duyệt', true);
    form.reset(); await loadList();
  } catch (err) { showMsg(msg, err.message, false); }
});
loadList().catch(e => showMsg(msg, e.message, false));
