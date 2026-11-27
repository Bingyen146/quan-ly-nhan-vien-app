-- Case Study 3: CSDL he thong Quan ly nhan vien (MySQL)
CREATE DATABASE IF NOT EXISTS QuanLyNhanVien CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE QuanLyNhanVien;

CREATE TABLE PhongBan (
    maPB   INT PRIMARY KEY AUTO_INCREMENT,
    tenPB  VARCHAR(100) NOT NULL,
    moTa   VARCHAR(255)
);

CREATE TABLE ChucVu (
    maCV    INT PRIMARY KEY AUTO_INCREMENT,
    tenCV   VARCHAR(100) NOT NULL,
    phuCap  DECIMAL(12,2) DEFAULT 0
);

CREATE TABLE NhanVien (
    maNV         INT PRIMARY KEY AUTO_INCREMENT,
    hoTen        VARCHAR(100) NOT NULL,
    ngaySinh     DATE,
    gioiTinh     VARCHAR(10),
    sdt          VARCHAR(15),
    email        VARCHAR(100),
    ngayVaoLam   DATE,
    luongCoBan   DECIMAL(12,2) NOT NULL DEFAULT 0,
    maPB         INT,
    maCV         INT,
    FOREIGN KEY (maPB) REFERENCES PhongBan(maPB),
    FOREIGN KEY (maCV) REFERENCES ChucVu(maCV)
);

-- Quan he 1-1 voi NhanVien: maNV vua la PK vua la FK
CREATE TABLE TaiKhoan (
    maNV          INT PRIMARY KEY,
    tenDangNhap   VARCHAR(50) NOT NULL UNIQUE,
    matKhau       VARCHAR(255) NOT NULL,  -- luu ma bam (hash), khong luu mat khau goc
    vaiTro        VARCHAR(30) NOT NULL,
    FOREIGN KEY (maNV) REFERENCES NhanVien(maNV)
);

CREATE TABLE ChamCong (
    maCC     INT PRIMARY KEY AUTO_INCREMENT,
    maNV     INT NOT NULL,
    ngay     DATE NOT NULL,
    gioVao   TIME,
    gioRa    TIME,
    UNIQUE (maNV, ngay),
    FOREIGN KEY (maNV) REFERENCES NhanVien(maNV)
);

CREATE TABLE NghiPhep (
    maDon      INT PRIMARY KEY AUTO_INCREMENT,
    maNV       INT NOT NULL,
    tuNgay     DATE NOT NULL,
    denNgay    DATE NOT NULL,
    lyDo       VARCHAR(255),
    trangThai  VARCHAR(20) NOT NULL DEFAULT 'Cho duyet',
    FOREIGN KEY (maNV) REFERENCES NhanVien(maNV)
);

CREATE TABLE BangLuong (
    maBL       INT PRIMARY KEY AUTO_INCREMENT,
    maNV       INT NOT NULL,
    thang      INT NOT NULL,
    nam        INT NOT NULL,
    tongLuong  DECIMAL(14,2),
    UNIQUE (maNV, thang, nam),
    FOREIGN KEY (maNV) REFERENCES NhanVien(maNV)
);

CREATE TABLE DuAn (
    maDA          INT PRIMARY KEY AUTO_INCREMENT,
    tenDA         VARCHAR(150) NOT NULL,
    ngayBatDau    DATE,
    ngayKetThuc   DATE
);

-- Bang trung gian cho quan he n-n NhanVien - DuAn
CREATE TABLE PhanCong (
    maNV          INT,
    maDA          INT,
    vaiTro        VARCHAR(50),
    ngayThamGia   DATE,
    PRIMARY KEY (maNV, maDA),
    FOREIGN KEY (maNV) REFERENCES NhanVien(maNV),
    FOREIGN KEY (maDA) REFERENCES DuAn(maDA)
);
