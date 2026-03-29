const { models } = require("../database");

async function renderCategories(res, message = null, error = null) {
  const categories = await models.Category.findAll({
    order: [["MaDanhMuc", "ASC"]]
  });

  return res.render("master/categories", {
    pageTitle: "Danh muc nhom thuc pham",
    activeMenu: "master",
    categories,
    message,
    error
  });
}

async function renderSuppliers(res, message = null, error = null) {
  const suppliers = await models.Supplier.findAll({
    order: [["MaNhaCungCap", "ASC"]]
  });

  return res.render("master/suppliers", {
    pageTitle: "Danh muc nha cung cap",
    activeMenu: "master",
    suppliers,
    message,
    error
  });
}

async function renderProducts(res, message = null, error = null) {
  const [products, categories, suppliers] = await Promise.all([
    models.Product.findAll({
      include: [models.Category, models.Supplier],
      order: [["MaSanPham", "ASC"]]
    }),
    models.Category.findAll({ order: [["MaDanhMuc", "ASC"]] }),
    models.Supplier.findAll({ order: [["MaNhaCungCap", "ASC"]] })
  ]);

  return res.render("master/products", {
    pageTitle: "Danh muc san pham",
    activeMenu: "master",
    products,
    categories,
    suppliers,
    message,
    error
  });
}

exports.categories = async (req, res) => {
  return renderCategories(res);
};

exports.products = async (req, res) => {
  return renderProducts(res);
};

exports.suppliers = async (req, res) => {
  return renderSuppliers(res);
};

exports.createCategory = async (req, res) => {
  const { name } = req.body;
  if (!name) {
    return renderCategories(res, null, "Can nhap ten danh muc.");
  }

  try {
    await models.Category.create({ TenDanhMuc: name });
  } catch (error) {
    return renderCategories(res, null, "Khong the them danh muc.");
  }

  return renderCategories(res, "Da them danh muc.");
};

exports.updateCategory = async (req, res) => {
  const category = await models.Category.findByPk(req.params.id);
  if (!category) {
    return renderCategories(res, null, "Khong tim thay danh muc can sua.");
  }

  category.TenDanhMuc = req.body.name || category.TenDanhMuc;
  await category.save();
  return renderCategories(res, "Da cap nhat danh muc.");
};

exports.deleteCategory = async (req, res) => {
  const category = await models.Category.findByPk(req.params.id);
  if (!category) {
    return renderCategories(res, null, "Khong tim thay danh muc can xoa.");
  }

  try {
    await category.destroy();
  } catch (error) {
    return renderCategories(res, null, "Danh muc dang duoc san pham su dung, khong the xoa.");
  }

  return renderCategories(res, "Da xoa danh muc.");
};

exports.createProduct = async (req, res) => {
  const { name, categoryId, supplierId, unit } = req.body;
  if (!name || !categoryId || !unit) {
    return renderProducts(res, null, "Can nhap day du ten san pham, danh muc va don vi tinh.");
  }

  try {
    await models.Product.create({
      TenSanPham: name,
      MaDanhMuc: categoryId,
      MaNhaCungCap: supplierId || null,
      DonViTinh: unit
    });
  } catch (error) {
    return renderProducts(res, null, "Khong the them san pham moi.");
  }

  return renderProducts(res, "Da them san pham moi.");
};

exports.updateProduct = async (req, res) => {
  const product = await models.Product.findByPk(req.params.id);
  if (!product) {
    return renderProducts(res, null, "Khong tim thay san pham can sua.");
  }

  const { name, categoryId, supplierId, unit } = req.body;
  product.TenSanPham = name || product.TenSanPham;
  product.MaDanhMuc = categoryId || product.MaDanhMuc;
  product.MaNhaCungCap = supplierId || null;
  product.DonViTinh = unit || product.DonViTinh;
  await product.save();

  return renderProducts(res, "Da cap nhat san pham.");
};

exports.deleteProduct = async (req, res) => {
  const product = await models.Product.findByPk(req.params.id);
  if (!product) {
    return renderProducts(res, null, "Khong tim thay san pham can xoa.");
  }

  try {
    await product.destroy();
  } catch (error) {
    return renderProducts(res, null, "San pham da phat sinh giao dich hoac lo hang, khong the xoa.");
  }

  return renderProducts(res, "Da xoa san pham.");
};

exports.createSupplier = async (req, res) => {
  const { name, phone, email, address } = req.body;
  if (!name) {
    return renderSuppliers(res, null, "Can nhap ten nha cung cap.");
  }

  try {
    await models.Supplier.create({
      TenNhaCungCap: name,
      SoDienThoai: phone || null,
      Email: email || null,
      DiaChi: address || null
    });
  } catch (error) {
    return renderSuppliers(res, null, "Khong the them nha cung cap.");
  }

  return renderSuppliers(res, "Da them nha cung cap.");
};

exports.updateSupplier = async (req, res) => {
  const supplier = await models.Supplier.findByPk(req.params.id);
  if (!supplier) {
    return renderSuppliers(res, null, "Khong tim thay nha cung cap can sua.");
  }

  supplier.TenNhaCungCap = req.body.name || supplier.TenNhaCungCap;
  supplier.SoDienThoai = req.body.phone || null;
  supplier.Email = req.body.email || null;
  supplier.DiaChi = req.body.address || null;
  await supplier.save();

  return renderSuppliers(res, "Da cap nhat nha cung cap.");
};

exports.deleteSupplier = async (req, res) => {
  const supplier = await models.Supplier.findByPk(req.params.id);
  if (!supplier) {
    return renderSuppliers(res, null, "Khong tim thay nha cung cap can xoa.");
  }

  try {
    await supplier.destroy();
  } catch (error) {
    return renderSuppliers(res, null, "Nha cung cap dang duoc su dung, khong the xoa.");
  }

  return renderSuppliers(res, "Da xoa nha cung cap.");
};
