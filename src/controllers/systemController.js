const bcrypt = require("bcryptjs");

const { models } = require("../database");
const ROLE_OPTIONS = ["Quan ly", "Nhan vien kho", "Nhan vien ban hang"];

function renderCreateUserForm(res, message = null, error = null, values = {}) {
  return res.render("system/user-create", {
    pageTitle: "Them 1 nhan vien moi",
    activeMenu: "system",
    roleOptions: ROLE_OPTIONS,
    message,
    error,
    values: {
      fullName: values.fullName || "",
      username: values.username || "",
      role: values.role || "Nhan vien ban hang"
    }
  });
}

function renderEditUserForm(res, user, message = null, error = null, values = {}) {
  return res.render("system/user-edit", {
    pageTitle: "Sua thong tin nhan vien",
    activeMenu: "system",
    roleOptions: ROLE_OPTIONS,
    message,
    error,
    user,
    values: {
      fullName: values.fullName ?? user.HoTen,
      username: user.TenDangNhap,
      role: values.role ?? user.VaiTro,
      status: values.status ?? user.TrangThai
    }
  });
}

async function renderUsers(res, message = null, error = null) {
  const userSamples = await models.User.findAll({
    order: [["MaNhanVien", "ASC"]]
  });

  const roleCounts = userSamples.reduce((accumulator, user) => {
    accumulator[user.VaiTro] = (accumulator[user.VaiTro] || 0) + 1;
    return accumulator;
  }, {});

  const roleStats = Object.entries(roleCounts).map(([role, users]) => ({
    role,
    users,
    access:
      role === "Quan ly"
        ? "Dang nhap, phan quyen, bao cao, quan tri"
        : role === "Nhan vien kho"
          ? "Nhap kho, xu ly hang het han"
          : "Xuat kho FIFO, theo doi dashboard"
  }));

  return res.render("system/users", {
    pageTitle: "Quan ly tai khoan & phan quyen",
    activeMenu: "system",
    roleStats,
    userSamples,
    roleOptions: ROLE_OPTIONS,
    message,
    error
  });
}

exports.users = async (req, res) => {
  return renderUsers(res);
};

exports.createUserForm = async (req, res) => {
  return renderCreateUserForm(res);
};

exports.viewUser = async (req, res) => {
  const user = await models.User.findByPk(req.params.id);
  if (!user) {
    return renderUsers(res, null, "Khong tim thay tai khoan can xem.");
  }

  return res.render("system/user-view", {
    pageTitle: "Xem thong tin nhan vien",
    activeMenu: "system",
    user
  });
};

exports.editUserForm = async (req, res) => {
  const user = await models.User.findByPk(req.params.id);
  if (!user) {
    return renderUsers(res, null, "Khong tim thay tai khoan can sua.");
  }

  return renderEditUserForm(res, user);
};

exports.createUser = async (req, res) => {
  const { fullName, username, password, role } = req.body;
  if (!fullName || !username || !password || !role) {
    return renderCreateUserForm(res, null, "Can nhap day du ho ten, ten dang nhap, mat khau va vai tro.", req.body);
  }

  const existing = await models.User.findOne({ where: { TenDangNhap: username } });
  if (existing) {
    return renderCreateUserForm(res, null, "Ten dang nhap da ton tai.", req.body);
  }

  try {
    await models.User.create({
      HoTen: fullName,
      TenDangNhap: username,
      MatKhau: await bcrypt.hash(password, 10),
      VaiTro: role,
      TrangThai: "Hoat dong"
    });
  } catch (error) {
    return renderCreateUserForm(res, null, "Khong the tao tai khoan moi.", req.body);
  }

  return renderCreateUserForm(res, "Da them tai khoan moi.");
};

exports.updateUser = async (req, res) => {
  const user = await models.User.findByPk(req.params.id);
  if (!user) {
    return renderUsers(res, null, "Khong tim thay tai khoan can sua.");
  }

  const { fullName, role, status } = req.body;
  if (!fullName || !role || !status) {
    return renderEditUserForm(res, user, null, "Can nhap day du thong tin cap nhat.", req.body);
  }

  user.HoTen = fullName || user.HoTen;
  user.VaiTro = role || user.VaiTro;
  user.TrangThai = status || user.TrangThai;
  await user.save();

  return renderEditUserForm(res, user, "Da cap nhat tai khoan.");
};

exports.deleteUser = async (req, res) => {
  const user = await models.User.findByPk(req.params.id);
  if (!user) {
    return renderUsers(res, null, "Khong tim thay tai khoan can xoa.");
  }

  if (user.MaNhanVien === req.user.MaNhanVien) {
    return renderUsers(res, null, "Khong the tu xoa tai khoan dang dang nhap.");
  }

  try {
    await user.destroy();
  } catch (error) {
    return renderUsers(res, null, "Tai khoan dang duoc su dung, khong the xoa.");
  }

  return renderUsers(res, "Da xoa tai khoan.");
};

exports.changePassword = (req, res) => {
  res.render("system/change-password", {
    pageTitle: "Doi mat khau",
    activeMenu: "system",
    message: null,
    error: null
  });
};

exports.updatePassword = async (req, res) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;

  if (!currentPassword || !newPassword || newPassword !== confirmPassword) {
    return res.status(400).render("system/change-password", {
      pageTitle: "Doi mat khau",
      activeMenu: "system",
      message: null,
      error: "Thong tin doi mat khau khong hop le."
    });
  }

  const user = await models.User.findByPk(req.user.MaNhanVien);
  const isMatch = await bcrypt.compare(currentPassword, user.MatKhau);

  if (!isMatch) {
    return res.status(400).render("system/change-password", {
      pageTitle: "Doi mat khau",
      activeMenu: "system",
      message: null,
      error: "Mat khau hien tai khong dung."
    });
  }

  user.MatKhau = await bcrypt.hash(newPassword, 10);
  await user.save();

  return res.render("system/change-password", {
    pageTitle: "Doi mat khau",
    activeMenu: "system",
    message: "Cap nhat mat khau thanh cong.",
    error: null
  });
};
