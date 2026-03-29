const { Op, models } = require("../database");
const { daysUntil, expiryStatus, formatCurrency } = require("../utils/viewHelpers");

exports.dashboard = async (req, res) => {
  const batches = await models.Batch.findAll({
    include: [models.Product],
    order: [["HanSuDung", "ASC"]]
  });

  const expiryAlerts = batches
    .map((batch) => ({
      product: batch.Product.TenSanPham,
      batchId: batch.MaLoCode,
      daysLeft: daysUntil(batch.HanSuDung),
      status: expiryStatus(daysUntil(batch.HanSuDung))
    }))
    .filter((item) => item.daysLeft <= 30);

  res.render("reporting/dashboard", {
    pageTitle: "Dashboard canh bao HSD",
    activeMenu: "reporting",
    expiryAlerts,
    summary: {
      sevenDays: expiryAlerts.filter((item) => item.daysLeft >= 0 && item.daysLeft <= 7).length,
      thirtyDays: expiryAlerts.filter((item) => item.daysLeft >= 0 && item.daysLeft <= 30).length,
      expired: expiryAlerts.filter((item) => item.daysLeft < 0).length
    }
  });
};

exports.stock = async (req, res) => {
  const batches = await models.Batch.findAll({
    where: { SoLuongTon: { [Op.gt]: 0 } },
    include: [models.Product],
    order: [["HanSuDung", "ASC"]]
  });

  const stockReport = batches.map((batch) => ({
    product: batch.Product.TenSanPham,
    location: batch.ViTriKho,
    quantity: batch.SoLuongTon,
    unit: batch.Product.DonViTinh
  }));

  res.render("reporting/stock", {
    pageTitle: "Bao cao tong ton kho",
    activeMenu: "reporting",
    stockReport
  });
};

exports.waste = async (req, res) => {
  const [batches, wasteLogs] = await Promise.all([
    models.Batch.findAll({
      include: [models.Product]
    }),
    models.WasteDisposal.findAll({
      include: [{ model: models.Batch, include: [models.Product] }, models.User],
      order: [["NgayHuy", "DESC"]]
    })
  ]);

  const wasteReport = batches
    .filter((batch) => daysUntil(batch.HanSuDung) < 0 && batch.SoLuongTon > 0)
    .map((batch) => ({
      batchId: batch.MaLo,
      product: batch.Product.TenSanPham,
      quantity: batch.SoLuongTon,
      value: formatCurrency(batch.SoLuongTon * Number(batch.GiaNhap)),
      reason: "Het han su dung"
    }));

  res.render("reporting/waste", {
    pageTitle: "Bao cao hao hut",
    activeMenu: "reporting",
    wasteReport,
    wasteLogs,
    message: null,
    error: null
  });
};

exports.disposeWaste = async (req, res) => {
  const { batchId, quantity, reason } = req.body;
  const batch = await models.Batch.findByPk(batchId, { include: [models.Product] });

  if (!batch || !quantity || Number(quantity) <= 0 || !reason) {
    return exports.waste(req, res);
  }

  const disposeQty = Math.min(Number(quantity), batch.SoLuongTon);
  batch.SoLuongTon -= disposeQty;
  await batch.save();

  await models.WasteDisposal.create({
    MaLo: batch.MaLo,
    MaNhanVien: req.user.MaNhanVien,
    SoLuongHuy: disposeQty,
    LyDoHuy: reason
  });

  const [batches, wasteLogs] = await Promise.all([
    models.Batch.findAll({ include: [models.Product] }),
    models.WasteDisposal.findAll({
      include: [{ model: models.Batch, include: [models.Product] }, models.User],
      order: [["NgayHuy", "DESC"]]
    })
  ]);

  const wasteReport = batches
    .filter((item) => daysUntil(item.HanSuDung) < 0 && item.SoLuongTon > 0)
    .map((item) => ({
      batchId: item.MaLo,
      product: item.Product.TenSanPham,
      quantity: item.SoLuongTon,
      value: formatCurrency(item.SoLuongTon * Number(item.GiaNhap)),
      reason: "Het han su dung"
    }));

  return res.render("reporting/waste", {
    pageTitle: "Bao cao hao hut",
    activeMenu: "reporting",
    wasteReport,
    wasteLogs,
    message: `Da xuat huy ${disposeQty} don vi cho lo ${batch.MaLoCode}.`,
    error: null
  });
};
