// Ket noi MySQL (connection pool)
require('dotenv').config();
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'QuanLyNhanVien',
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true, // tra ve DATE dang chuoi 'YYYY-MM-DD', tranh lech mui gio
});

module.exports = pool;
