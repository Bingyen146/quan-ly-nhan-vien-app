// Diem khoi dong: Express phuc vu API va file giao dien (frontend/)
require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/nhanvien', require('./routes/nhanVienRoutes'));
app.use('/api/nghiphep', require('./routes/nghiPhepRoutes'));

app.use(express.static(path.join(__dirname, '../../frontend')));

app.use('/api', (req, res) => res.status(404).json({ message: 'Không tìm thấy API' }));

// Bat loi chung: JSON gui len sai dinh dang -> 400 (khong lo stack trace)
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Dữ liệu gửi lên không đúng định dạng JSON' });
  console.error(err);
  res.status(500).json({ message: 'Lỗi máy chủ' });
});

const PORT = process.env.PORT || 3000;
if (require.main === module) {
  app.listen(PORT, () => console.log(`Server chay tai http://localhost:${PORT}`));
}
module.exports = app;
