const bcrypt = require("bcryptjs");
const mysql = require("mysql2/promise");
const { Sequelize, DataTypes, Op } = require("sequelize");

const databaseName = process.env.DB_NAME || "freshcaredb";

function buildConfig(database) {
  return {
    dialect: process.env.DB_DIALECT || "mysql",
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    database,
    username: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    logging: false,
    dialectOptions: {
      charset: "utf8mb4"
    },
    define: {
      freezeTableName: true
    }
  };
}

const sequelize = new Sequelize(buildConfig(databaseName));

const Category = sequelize.define(
  "Category",
  {
    MaDanhMuc: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    TenDanhMuc: { type: DataTypes.STRING(100), allowNull: false }
  },
  { tableName: "DANH_MUC", timestamps: false }
);

const Supplier = sequelize.define(
  "Supplier",
  {
    MaNhaCungCap: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    TenNhaCungCap: { type: DataTypes.STRING(150), allowNull: false },
    SoDienThoai: { type: DataTypes.STRING(20) },
    Email: { type: DataTypes.STRING(120) },
    DiaChi: { type: DataTypes.STRING(255) }
  },
  { tableName: "NHA_CUNG_CAP", timestamps: false }
);

const Product = sequelize.define(
  "Product",
  {
    MaSanPham: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    MaDanhMuc: { type: DataTypes.INTEGER, allowNull: false },
    MaNhaCungCap: { type: DataTypes.INTEGER, allowNull: true },
    TenSanPham: { type: DataTypes.STRING(150), allowNull: false },
    DonViTinh: { type: DataTypes.STRING(50), allowNull: false }
  },
  { tableName: "SAN_PHAM", timestamps: false }
);

const Batch = sequelize.define(
  "Batch",
  {
    MaLo: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    MaLoCode: { type: DataTypes.STRING(50), allowNull: false, unique: true },
    MaSanPham: { type: DataTypes.INTEGER, allowNull: false },
    SoLuongTon: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    NgaySanXuat: { type: DataTypes.DATE, allowNull: false },
    HanSuDung: { type: DataTypes.DATE, allowNull: false },
    ViTriKho: { type: DataTypes.STRING(100), allowNull: false, defaultValue: "Kho chinh" },
    GiaNhap: { type: DataTypes.DECIMAL(18, 2), allowNull: false, defaultValue: 0 }
  },
  { tableName: "LO_HANG", timestamps: false }
);

const User = sequelize.define(
  "User",
  {
    MaNhanVien: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    HoTen: { type: DataTypes.STRING(120), allowNull: false },
    TenDangNhap: { type: DataTypes.STRING(50), allowNull: false, unique: true },
    MatKhau: { type: DataTypes.STRING(255), allowNull: false },
    VaiTro: { type: DataTypes.STRING(50), allowNull: false },
    TrangThai: { type: DataTypes.STRING(30), allowNull: false, defaultValue: "Hoat dong" }
  },
  { tableName: "NGUOI_DUNG", timestamps: false }
);

const Invoice = sequelize.define(
  "Invoice",
  {
    MaHoaDon: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    MaNhanVien: { type: DataTypes.INTEGER, allowNull: false },
    NgayLap: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    TongTien: { type: DataTypes.DECIMAL(18, 2), allowNull: false, defaultValue: 0 }
  },
  { tableName: "HOA_DON", timestamps: false }
);

const InvoiceDetail = sequelize.define(
  "InvoiceDetail",
  {
    MaChiTiet: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    MaHoaDon: { type: DataTypes.INTEGER, allowNull: false },
    MaSanPham: { type: DataTypes.INTEGER, allowNull: false },
    SoLuongMua: { type: DataTypes.INTEGER, allowNull: false },
    DonGia: { type: DataTypes.DECIMAL(18, 2), allowNull: false }
  },
  { tableName: "CHI_TIET_HOA_DON", timestamps: false }
);

const PurchaseReceipt = sequelize.define(
  "PurchaseReceipt",
  {
    MaPhieuNhap: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    SoPhieu: { type: DataTypes.STRING(50), allowNull: false, unique: true },
    MaNhanVien: { type: DataTypes.INTEGER, allowNull: false },
    MaNhaCungCap: { type: DataTypes.INTEGER, allowNull: true },
    NgayNhap: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    GhiChu: { type: DataTypes.STRING(255) }
  },
  { tableName: "PHIEU_NHAP", timestamps: false }
);

const PurchaseReceiptDetail = sequelize.define(
  "PurchaseReceiptDetail",
  {
    MaChiTietNhap: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    MaPhieuNhap: { type: DataTypes.INTEGER, allowNull: false },
    MaSanPham: { type: DataTypes.INTEGER, allowNull: false },
    MaLo: { type: DataTypes.INTEGER, allowNull: false },
    SoLuongNhap: { type: DataTypes.INTEGER, allowNull: false },
    DonGiaNhap: { type: DataTypes.DECIMAL(18, 2), allowNull: false, defaultValue: 0 }
  },
  { tableName: "CHI_TIET_PHIEU_NHAP", timestamps: false }
);

const WasteDisposal = sequelize.define(
  "WasteDisposal",
  {
    MaHuy: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    MaLo: { type: DataTypes.INTEGER, allowNull: false },
    MaNhanVien: { type: DataTypes.INTEGER, allowNull: false },
    SoLuongHuy: { type: DataTypes.INTEGER, allowNull: false },
    LyDoHuy: { type: DataTypes.STRING(255), allowNull: false },
    NgayHuy: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
  },
  { tableName: "XUAT_HUY", timestamps: false }
);

Category.hasMany(Product, { foreignKey: "MaDanhMuc" });
Product.belongsTo(Category, { foreignKey: "MaDanhMuc" });

Supplier.hasMany(Product, { foreignKey: "MaNhaCungCap" });
Product.belongsTo(Supplier, { foreignKey: "MaNhaCungCap" });

Product.hasMany(Batch, { foreignKey: "MaSanPham" });
Batch.belongsTo(Product, { foreignKey: "MaSanPham" });

User.hasMany(Invoice, { foreignKey: "MaNhanVien" });
Invoice.belongsTo(User, { foreignKey: "MaNhanVien" });

Invoice.hasMany(InvoiceDetail, { foreignKey: "MaHoaDon" });
InvoiceDetail.belongsTo(Invoice, { foreignKey: "MaHoaDon" });
Product.hasMany(InvoiceDetail, { foreignKey: "MaSanPham" });
InvoiceDetail.belongsTo(Product, { foreignKey: "MaSanPham" });

User.hasMany(PurchaseReceipt, { foreignKey: "MaNhanVien" });
PurchaseReceipt.belongsTo(User, { foreignKey: "MaNhanVien" });
Supplier.hasMany(PurchaseReceipt, { foreignKey: "MaNhaCungCap" });
PurchaseReceipt.belongsTo(Supplier, { foreignKey: "MaNhaCungCap" });
PurchaseReceipt.hasMany(PurchaseReceiptDetail, { foreignKey: "MaPhieuNhap" });
PurchaseReceiptDetail.belongsTo(PurchaseReceipt, { foreignKey: "MaPhieuNhap" });
Product.hasMany(PurchaseReceiptDetail, { foreignKey: "MaSanPham" });
PurchaseReceiptDetail.belongsTo(Product, { foreignKey: "MaSanPham" });
Batch.hasMany(PurchaseReceiptDetail, { foreignKey: "MaLo" });
PurchaseReceiptDetail.belongsTo(Batch, { foreignKey: "MaLo" });
Batch.hasMany(WasteDisposal, { foreignKey: "MaLo" });
WasteDisposal.belongsTo(Batch, { foreignKey: "MaLo" });
User.hasMany(WasteDisposal, { foreignKey: "MaNhanVien" });
WasteDisposal.belongsTo(User, { foreignKey: "MaNhanVien" });

async function seedDatabase() {
  const userCount = await User.count();
  if (userCount > 0) {
    return;
  }

  const [rauCu, thitTuoiSong, traiCay] = await Category.bulkCreate(
    [
      { TenDanhMuc: "Rau cu qua" },
      { TenDanhMuc: "Thit tuoi song" },
      { TenDanhMuc: "Trai cay" }
    ],
    { returning: true }
  );

  const [supplierA, supplierB, supplierC] = await Supplier.bulkCreate(
    [
      {
        TenNhaCungCap: "Hop tac xa Nong san VietGAP",
        SoDienThoai: "0901234567",
        Email: "vietgap@example.com",
        DiaChi: "Da Lat, Lam Dong"
      },
      {
        TenNhaCungCap: "Fresh Meat Partner",
        SoDienThoai: "0912345678",
        Email: "meat@example.com",
        DiaChi: "Bien Hoa, Dong Nai"
      },
      {
        TenNhaCungCap: "Fruit Import Hub",
        SoDienThoai: "0988123123",
        Email: "fruit@example.com",
        DiaChi: "Thu Duc, TP HCM"
      }
    ],
    { returning: true }
  );

  const [rauMuong, thitBaChi, taoFuji] = await Product.bulkCreate(
    [
      {
        MaDanhMuc: rauCu.MaDanhMuc,
        MaNhaCungCap: supplierA.MaNhaCungCap,
        TenSanPham: "Rau muong chuan VietGAP",
        DonViTinh: "Bo"
      },
      {
        MaDanhMuc: thitTuoiSong.MaDanhMuc,
        MaNhaCungCap: supplierB.MaNhaCungCap,
        TenSanPham: "Thit ba chi heo",
        DonViTinh: "Kg"
      },
      {
        MaDanhMuc: traiCay.MaDanhMuc,
        MaNhaCungCap: supplierC.MaNhaCungCap,
        TenSanPham: "Tao Fuji nhap khau",
        DonViTinh: "Hop"
      }
    ],
    { returning: true }
  );

  await Batch.bulkCreate([
    {
      MaLoCode: "BATCH-RM-20260320-01",
      MaSanPham: rauMuong.MaSanPham,
      SoLuongTon: 50,
      NgaySanXuat: "2026-03-20",
      HanSuDung: "2026-03-25",
      ViTriKho: "Ke A1",
      GiaNhap: 12000
    },
    {
      MaLoCode: "BATCH-TB-20260328-01",
      MaSanPham: thitBaChi.MaSanPham,
      SoLuongTon: 30,
      NgaySanXuat: "2026-03-28",
      HanSuDung: "2026-04-15",
      ViTriKho: "Kho lanh B2",
      GiaNhap: 180000
    },
    {
      MaLoCode: "BATCH-TF-20260301-01",
      MaSanPham: taoFuji.MaSanPham,
      SoLuongTon: 100,
      NgaySanXuat: "2026-03-01",
      HanSuDung: "2026-08-01",
      ViTriKho: "Ke C3",
      GiaNhap: 95000
    }
  ]);

  const passwordHash = await bcrypt.hash("123456", 10);
  const [manager, khoUser, salesUser] = await User.bulkCreate(
    [
      { HoTen: "Nguyen Thi Lan", TenDangNhap: "quanly", MatKhau: passwordHash, VaiTro: "Quan ly" },
      { HoTen: "Tran Quoc Bao", TenDangNhap: "kho", MatKhau: passwordHash, VaiTro: "Nhan vien kho" },
      { HoTen: "Pham Minh Chau", TenDangNhap: "banhang", MatKhau: passwordHash, VaiTro: "Nhan vien ban hang" }
    ],
    { returning: true }
  );

  const invoice = await Invoice.create({
    MaNhanVien: salesUser.MaNhanVien,
    NgayLap: new Date(),
    TongTien: 285000
  });

  await InvoiceDetail.create({
    MaHoaDon: invoice.MaHoaDon,
    MaSanPham: taoFuji.MaSanPham,
    SoLuongMua: 3,
    DonGia: 95000
  });

  const receipt = await PurchaseReceipt.create({
    SoPhieu: "PN-20260329-001",
    MaNhanVien: khoUser.MaNhanVien,
    MaNhaCungCap: supplierA.MaNhaCungCap,
    NgayNhap: new Date(),
    GhiChu: "Phieu nhap kho khoi tao ban dau"
  });

  const firstBatch = await Batch.findOne({ where: { MaSanPham: rauMuong.MaSanPham } });
  await PurchaseReceiptDetail.create({
    MaPhieuNhap: receipt.MaPhieuNhap,
    MaSanPham: rauMuong.MaSanPham,
    MaLo: firstBatch.MaLo,
    SoLuongNhap: 50,
    DonGiaNhap: 12000
  });

  await Invoice.update({ TongTien: 285000 }, { where: { MaHoaDon: invoice.MaHoaDon } });

  await WasteDisposal.create({
    MaLo: 1,
    MaNhanVien: manager.MaNhanVien,
    SoLuongHuy: 5,
    LyDoHuy: "Hang da qua HSD"
  });
}

async function normalizeRoles() {
  await User.update({ VaiTro: "Quan ly" }, { where: { VaiTro: "Admin" } });
  await User.update({ VaiTro: "Nhan vien kho" }, { where: { VaiTro: "Kho" } });

  const salesCount = await User.count({ where: { VaiTro: "Nhan vien ban hang" } });
  if (salesCount === 0) {
    await User.create({
      HoTen: "Nhan Vien Ban Hang",
      TenDangNhap: "banhang",
      MatKhau: await bcrypt.hash("123456", 10),
      VaiTro: "Nhan vien ban hang",
      TrangThai: "Hoat dong"
    });
  }
}

async function ensureDatabaseExists() {
  const shouldCreate = String(process.env.DB_CREATE_IF_NOT_EXISTS || "true").toLowerCase() === "true";
  if (!shouldCreate) {
    return;
  }

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    multipleStatements: true
  });

  try {
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${databaseName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
  } finally {
    await connection.end();
  }
}

async function initializeDatabase() {
  const shouldAlter = String(process.env.DB_SYNC_ALTER || "false").toLowerCase() === "true";
  const shouldForce = String(process.env.DB_SYNC_FORCE || "false").toLowerCase() === "true";

  console.log(`[DB] Kiem tra database ${databaseName}...`);
  await ensureDatabaseExists();
  console.log(`[DB] Ket noi ${databaseName}...`);
  await sequelize.authenticate();
  console.log("[DB] Da ket noi MySQL thanh cong.");

  if (shouldForce) {
    console.log("[DB] Dang sync schema voi che do force.");
    await sequelize.sync({ force: true });
  } else if (shouldAlter) {
    console.log("[DB] Dang sync schema voi che do alter.");
    await sequelize.sync({ alter: true });
  } else {
    console.log("[DB] Dang sync schema voi che do an toan.");
    await sequelize.sync();
  }

  const tables = await sequelize.getQueryInterface().showAllTables();
  console.log(`[DB] Da sync schema. Tables: ${tables.join(", ")}`);
  await seedDatabase();
  await normalizeRoles();
  console.log("[DB] Da hoan tat seed/normalize du lieu.");
}

module.exports = {
  sequelize,
  Op,
  initializeDatabase,
  models: {
    Category,
    Supplier,
    Product,
    Batch,
    User,
    Invoice,
    InvoiceDetail,
    PurchaseReceipt,
    PurchaseReceiptDetail,
    WasteDisposal
  }
};
