const { Op, models, sequelize } = require("../database");
const { daysUntil, expiryStatus, formatCurrency, formatDate } = require("../utils/viewHelpers");

function createReceiptCode(prefix, count) {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  return `${prefix}-${datePart}-${String(count + 1).padStart(3, "0")}`;
}

function createBatchCode(productName) {
  const compact = productName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 4);
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const random = String(Date.now()).slice(-4);
  return `BATCH-${compact}-${datePart}-${random}`;
}

async function importScreenData() {
  const [productCount, products, suppliers] = await Promise.all([
    models.PurchaseReceipt.count(),
    models.Product.findAll({ include: [models.Category], order: [["MaSanPham", "ASC"]] }),
    models.Supplier.findAll({ order: [["MaNhaCungCap", "ASC"]] })
  ]);

  return {
    importDraft: {
      receiptNo: createReceiptCode("PN", productCount),
      warehouse: "Kho tong",
      createdBy: "",
      suggestedBatch: "Tu dong sau khi luu"
    },
    products,
    suppliers
  };
}

exports.createImport = async (req, res) => {
  const data = await importScreenData();
  res.render("inventory/import-create", {
    pageTitle: "Lap phieu nhap kho",
    activeMenu: "inventory",
    ...data,
    message: null,
    error: null
  });
};

exports.storeImport = async (req, res) => {
  const { receiptNo, productId, supplierId, quantity, manufactureDate, expiryDate, location, purchasePrice, note } = req.body;

  if (!productId || !quantity || !manufactureDate || !expiryDate) {
    const data = await importScreenData();
    return res.status(400).render("inventory/import-create", {
      pageTitle: "Lap phieu nhap kho",
      activeMenu: "inventory",
      ...data,
      message: null,
      error: "Can nhap day du san pham, so luong, ngay san xuat va HSD."
    });
  }

  const product = await models.Product.findByPk(productId);
  const batch = await models.Batch.create({
    MaLoCode: createBatchCode(product.TenSanPham),
    MaSanPham: productId,
    SoLuongTon: Number(quantity),
    NgaySanXuat: manufactureDate,
    HanSuDung: expiryDate,
    ViTriKho: location || "Kho tong",
    GiaNhap: Number(purchasePrice || 0)
  });

  const receipt = await models.PurchaseReceipt.create({
    SoPhieu: receiptNo,
    MaNhanVien: req.user.MaNhanVien,
    MaNhaCungCap: supplierId || product.MaNhaCungCap || null,
    NgayNhap: new Date(),
    GhiChu: note || null
  });

  await models.PurchaseReceiptDetail.create({
    MaPhieuNhap: receipt.MaPhieuNhap,
    MaSanPham: productId,
    MaLo: batch.MaLo,
    SoLuongNhap: Number(quantity),
    DonGiaNhap: Number(purchasePrice || 0)
  });

  const data = await importScreenData();
  return res.render("inventory/import-create", {
    pageTitle: "Lap phieu nhap kho",
    activeMenu: "inventory",
    ...data,
    message: `Da tao phieu nhap ${receipt.SoPhieu} va lo ${batch.MaLoCode}.`,
    error: null
  });
};

async function exportScreenData() {
  const [invoiceCount, products, batches] = await Promise.all([
    models.Invoice.count(),
    models.Product.findAll({
      include: [models.Category],
      order: [["MaSanPham", "ASC"]]
    }),
    models.Batch.findAll({
      where: {
        SoLuongTon: { [Op.gt]: 0 }
      },
      include: [models.Product],
      order: [["HanSuDung", "ASC"], ["NgaySanXuat", "ASC"]]
    })
  ]);

  const fifoPreviewByProduct = batches.reduce((accumulator, batch) => {
    const key = String(batch.MaSanPham);
    if (!accumulator[key]) {
      accumulator[key] = [];
    }

    accumulator[key].push({
      maLo: batch.MaLoCode,
      ngaySanXuat: formatDate(batch.NgaySanXuat),
      hanSuDung: formatDate(batch.HanSuDung),
      soLuongTon: batch.SoLuongTon,
      viTriKho: batch.ViTriKho,
      giaNhap: Number(batch.GiaNhap || 0)
    });

    return accumulator;
  }, {});

  const availableByProduct = Object.entries(fifoPreviewByProduct).reduce((accumulator, [key, productBatches]) => {
    accumulator[key] = productBatches.reduce((sum, item) => sum + Number(item.soLuongTon || 0), 0);
    return accumulator;
  }, {});

  return {
    exportDraft: {
      receiptNo: createReceiptCode("PX", invoiceCount),
      warehouse: "Kho tong",
      allocationRule: "FIFO theo HSD gan nhat"
    },
    products,
    fifoPreviewByProduct,
    availableByProduct
  };
}

exports.createExport = async (req, res) => {
  const data = await exportScreenData();
  res.render("inventory/export-create", {
    pageTitle: "Lap phieu xuat kho",
    activeMenu: "inventory",
    ...data,
    message: null,
    error: null
  });
};

exports.storeExport = async (req, res) => {
  const { productId, quantity, salePrice } = req.body;
  const neededQuantity = Number(quantity || 0);

  if (!productId || neededQuantity <= 0) {
    const data = await exportScreenData();
    return res.status(400).render("inventory/export-create", {
      pageTitle: "Lap phieu xuat kho",
      activeMenu: "inventory",
      ...data,
      message: null,
      error: "Can chon san pham va so luong xuat hop le."
    });
  }

  const eligibleBatches = await models.Batch.findAll({
    where: {
      MaSanPham: productId,
      SoLuongTon: { [Op.gt]: 0 }
    },
    order: [["HanSuDung", "ASC"], ["NgaySanXuat", "ASC"]]
  });

  const totalAvailable = eligibleBatches.reduce((sum, batch) => sum + batch.SoLuongTon, 0);
  if (totalAvailable < neededQuantity) {
    const data = await exportScreenData();
    return res.status(400).render("inventory/export-create", {
      pageTitle: "Lap phieu xuat kho",
      activeMenu: "inventory",
      ...data,
      message: null,
      error: "So luong ton khong du de xuat theo FIFO."
    });
  }

  await sequelize.transaction(async (transaction) => {
    let remaining = neededQuantity;

    for (const batch of eligibleBatches) {
      if (remaining <= 0) {
        break;
      }

      const allocated = Math.min(batch.SoLuongTon, remaining);
      batch.SoLuongTon -= allocated;
      await batch.save({ transaction });
      remaining -= allocated;
    }

    const invoice = await models.Invoice.create(
      {
        MaNhanVien: req.user.MaNhanVien,
        NgayLap: new Date(),
        TongTien: neededQuantity * Number(salePrice || 0)
      },
      { transaction }
    );

    await models.InvoiceDetail.create(
      {
        MaHoaDon: invoice.MaHoaDon,
        MaSanPham: productId,
        SoLuongMua: neededQuantity,
        DonGia: Number(salePrice || 0)
      },
      { transaction }
    );
  });

  const data = await exportScreenData();
  return res.render("inventory/export-create", {
    pageTitle: "Lap phieu xuat kho",
    activeMenu: "inventory",
    ...data,
    message: "Da lap phieu xuat va tru ton kho theo FIFO.",
    error: null
  });
};

exports.transactions = async (req, res) => {
  const [imports, invoices] = await Promise.all([
    models.PurchaseReceipt.findAll({
      include: [{ model: models.PurchaseReceiptDetail, include: [models.Product] }],
      order: [["NgayNhap", "DESC"]]
    }),
    models.Invoice.findAll({
      include: [{ model: models.InvoiceDetail, include: [models.Product] }],
      order: [["NgayLap", "DESC"]]
    })
  ]);

  const transactions = [
    ...imports.map((item) => ({
      code: item.SoPhieu,
      type: "Nhap kho",
      product: item.PurchaseReceiptDetails[0] ? item.PurchaseReceiptDetails[0].Product.TenSanPham : "",
      quantity: item.PurchaseReceiptDetails[0] ? item.PurchaseReceiptDetails[0].SoLuongNhap : 0,
      status: "Da nhap"
    })),
    ...invoices.map((item) => ({
      code: `HD-${String(item.MaHoaDon).padStart(5, "0")}`,
      type: "Xuat kho",
      product: item.InvoiceDetails[0] ? item.InvoiceDetails[0].Product.TenSanPham : "",
      quantity: item.InvoiceDetails[0] ? item.InvoiceDetails[0].SoLuongMua : 0,
      status: "Da xuat"
    }))
  ];

  res.render("inventory/transactions", {
    pageTitle: "Danh sach phieu nhap/xuat",
    activeMenu: "inventory",
    transactions
  });
};

exports.batches = async (req, res) => {
  const keyword = (req.query.q || "").trim();

  const batches = await models.Batch.findAll({
    where: keyword
      ? {
          [Op.or]: [
            { MaLoCode: { [Op.like]: `%${keyword}%` } },
            { ViTriKho: { [Op.like]: `%${keyword}%` } }
          ]
        }
      : undefined,
    include: [models.Product],
    order: [["HanSuDung", "ASC"]]
  });

  const mapped = batches.map((batch) => ({
    batchId: batch.MaLoCode,
    product: batch.Product.TenSanPham,
    importedAt: formatDate(batch.NgaySanXuat),
    expiryDate: formatDate(batch.HanSuDung),
    remaining: batch.SoLuongTon,
    location: batch.ViTriKho,
    status: expiryStatus(daysUntil(batch.HanSuDung))
  }));

  res.render("inventory/batches", {
    pageTitle: "Tra cuu lo hang",
    activeMenu: "inventory",
    batches: mapped,
    keyword
  });
};
