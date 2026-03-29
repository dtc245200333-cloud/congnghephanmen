const { models } = require("../database");
const { systemFeatures } = require("../data/features");
const { daysUntil, expiryStatus, formatCurrency, formatDate } = require("../utils/viewHelpers");
const { hasPermission } = require("../utils/permissions");

const modules = [
  { name: "Dashboard", links: [{ label: "Tong quan canh bao", href: "/" }] },
  { name: "San pham", links: [{ label: "Quan ly san pham", href: "/master/products" }] },
  { name: "Nhap kho", links: [{ label: "Quan ly lo hang", href: "/inventory/imports/create" }] },
  { name: "Xuat kho", links: [{ label: "FIFO xuat kho", href: "/inventory/exports/create" }] },
  { name: "Bao cao", links: [{ label: "Ton kho & hao hut", href: "/reporting/stock" }] }
];

const quickActions = [
  { label: "Tim", href: "/inventory/batches" },
  { label: "Nhap", href: "/inventory/imports/create" },
  { label: "Xuat", href: "/inventory/exports/create" },
  { label: "Huy", href: "/reporting/waste" },
  { label: "Xem TT", href: "/reporting/dashboard" }
];

exports.index = async (req, res) => {
  const [batches, users, products, wasteLogs] = await Promise.all([
    models.Batch.findAll({
      include: [
        {
          model: models.Product,
          include: [models.Supplier, models.Category]
        }
      ],
      order: [["HanSuDung", "ASC"]]
    }),
    models.User.findAll({ order: [["MaNhanVien", "ASC"]] }),
    models.Product.findAll({ include: [models.Category], order: [["MaSanPham", "ASC"]] }),
    models.WasteDisposal.findAll({
      include: [{ model: models.Batch, include: [models.Product] }, models.User],
      order: [["NgayHuy", "DESC"]]
    })
  ]);

  const homeRows = batches.map((batch) => ({
    code: `SP${String(batch.Product.MaSanPham).padStart(3, "0")}`,
    name: batch.Product.TenSanPham,
    batchId: batch.MaLoCode,
    quantity: batch.SoLuongTon,
    expiryDate: formatDate(batch.HanSuDung),
    location: batch.ViTriKho,
    supplier: batch.Product.Supplier ? batch.Product.Supplier.TenNhaCungCap : "",
    status: expiryStatus(daysUntil(batch.HanSuDung)),
    daysLeft: daysUntil(batch.HanSuDung),
    statusClass:
      daysUntil(batch.HanSuDung) < 0
        ? "status-danger"
        : daysUntil(batch.HanSuDung) <= 30
          ? "status-warning"
          : "status-safe"
  }));

  const expiringBatches = batches.filter((batch) => daysUntil(batch.HanSuDung) <= 30);
  const expiredBatches = batches.filter((batch) => daysUntil(batch.HanSuDung) < 0 && batch.SoLuongTon > 0);

  const featureData = [
    {
      ...systemFeatures[0],
      route: "/login",
      granted: true,
      data: [
        `Nguoi dang nhap: ${req.user.HoTen}`,
        `Vai tro hien tai: ${req.user.VaiTro}`,
        "Dang nhap / dang xuat bang JWT cookie"
      ]
    },
    {
      ...systemFeatures[1],
      route: "/master/products",
      granted: hasPermission(req.user, "products.manage"),
      data: [
        `Tong san pham: ${products.length}`,
        `Nhom hang: ${new Set(products.map((item) => item.Category?.TenDanhMuc).filter(Boolean)).size}`,
        `San pham dau tien: ${products[0] ? products[0].TenSanPham : "Chua co"}`
      ]
    },
    {
      ...systemFeatures[2],
      route: "/inventory/imports/create",
      granted: hasPermission(req.user, "inventory.import"),
      data: [
        `Tong lo hang: ${batches.length}`,
        `Lo moi nhat: ${batches[0] ? batches[0].MaLoCode : "Chua co"}`,
        "Co day du truong NSX, HSD va so luong ton"
      ]
    },
    {
      ...systemFeatures[3],
      route: "/inventory/exports/create",
      granted: hasPermission(req.user, "inventory.export"),
      data: [
        "Cap phat theo FIFO",
        `Lo sap het han can uu tien: ${expiringBatches.length}`,
        `Lo ton kho con hang: ${batches.filter((item) => item.SoLuongTon > 0).length}`
      ]
    },
    {
      ...systemFeatures[4],
      route: "/reporting/dashboard",
      granted: hasPermission(req.user, "dashboard.view"),
      data: [
        `Con han: ${batches.filter((item) => daysUntil(item.HanSuDung) > 30).length}`,
        `Can han: ${expiringBatches.filter((item) => {
          const days = daysUntil(item.HanSuDung);
          return days >= 0 && days <= 30;
        }).length}`,
        `Het han: ${expiredBatches.length}`
      ]
    },
    {
      ...systemFeatures[5],
      route: "/reporting/waste",
      granted: hasPermission(req.user, "waste.manage"),
      data: [
        `Lo het han con ton: ${expiredBatches.length}`,
        `So lan xuat huy: ${wasteLogs.length}`,
        `Lan gan nhat: ${wasteLogs[0] ? new Date(wasteLogs[0].NgayHuy).toLocaleDateString("vi-VN") : "Chua co"}`
      ]
    },
    {
      ...systemFeatures[6],
      route: "/reporting/stock",
      granted: hasPermission(req.user, "reports.view"),
      data: [
        `Tong ton kho: ${batches.reduce((sum, item) => sum + item.SoLuongTon, 0)}`,
        `Gia tri hao hut: ${formatCurrency(wasteLogs.reduce((sum, item) => {
          const giaNhap = item.Batch ? Number(item.Batch.GiaNhap || 0) : 0;
          return sum + item.SoLuongHuy * giaNhap;
        }, 0))}`,
        `So dong bao cao hao hut: ${wasteLogs.length}`
      ]
    },
    {
      ...systemFeatures[7],
      route: "/system/users",
      granted: hasPermission(req.user, "users.manage"),
      data: [
        `Tong tai khoan: ${users.length}`,
        `Quan ly: ${users.filter((item) => item.VaiTro === "Quan ly").length}`,
        `Nhan vien kho: ${users.filter((item) => item.VaiTro === "Nhan vien kho").length}`,
        `Nhan vien ban hang: ${users.filter((item) => item.VaiTro === "Nhan vien ban hang").length}`
      ]
    }
  ];

  const mainScreens = [
    { title: "Dang nhap", desc: "Dang nhap / dang xuat, phan quyen theo vai tro", href: "/login" },
    { title: "San pham", desc: "Them, cap nhat va xoa thong tin san pham", href: "/master/products" },
    { title: "Nhap kho", desc: "Tao lo hang, gan NSX / HSD / cap nhat ton", href: "/inventory/imports/create" },
    { title: "Xuat kho FIFO", desc: "Tu dong chon lo hang phu hop de xuat", href: "/inventory/exports/create" },
    { title: "Dashboard HSD", desc: "Theo doi con han, can han, het han", href: "/reporting/dashboard" }
  ];

  res.render("home/index", {
    pageTitle: "FreshCare - Quan ly kho & HSD",
    activeMenu: "home",
    modules,
    quickActions,
    homeRows,
    featureData,
    mainScreens,
    summary: {
      products: products.length,
      users: users.length,
      expiring: expiringBatches.length,
      expired: expiredBatches.length
    }
  });
};
