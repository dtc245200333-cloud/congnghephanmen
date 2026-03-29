const bcrypt = require("bcryptjs");

const { models } = require("../database");
const { COOKIE_NAME, signAuthToken } = require("../middleware/auth");

exports.showLogin = (req, res) => {
  res.render("system/login", {
    pageTitle: "Dang nhap FreshCare",
    error: null
  });
};

exports.login = async (req, res) => {
  const { username, password } = req.body;

  const user = await models.User.findOne({ where: { TenDangNhap: username } });
  if (!user) {
    return res.status(401).render("system/login", {
      pageTitle: "Dang nhap FreshCare",
      error: "Sai ten dang nhap hoac mat khau."
    });
  }

  const isMatch = await bcrypt.compare(password, user.MatKhau);
  if (!isMatch || user.TrangThai !== "Hoat dong") {
    return res.status(401).render("system/login", {
      pageTitle: "Dang nhap FreshCare",
      error: "Tai khoan khong hop le hoac da bi khoa."
    });
  }

  const token = signAuthToken(user);
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 8 * 60 * 60 * 1000
  });

  return res.redirect("/");
};

exports.logout = (req, res) => {
  res.clearCookie(COOKIE_NAME);
  res.redirect("/login");
};

exports.showForgotPassword = (req, res) => {
  res.render("system/forgot-password", {
    pageTitle: "Quen mat khau",
    error: null,
    message: null
  });
};

exports.resetPassword = async (req, res) => {
  const { username, newPassword, confirmPassword } = req.body;

  if (!username || !newPassword || !confirmPassword) {
    return res.status(400).render("system/forgot-password", {
      pageTitle: "Quen mat khau",
      error: "Can nhap day du ten dang nhap va mat khau moi.",
      message: null
    });
  }

  if (newPassword !== confirmPassword) {
    return res.status(400).render("system/forgot-password", {
      pageTitle: "Quen mat khau",
      error: "Xac nhan mat khau moi khong khop.",
      message: null
    });
  }

  const user = await models.User.findOne({ where: { TenDangNhap: username } });
  if (!user) {
    return res.status(404).render("system/forgot-password", {
      pageTitle: "Quen mat khau",
      error: "Khong tim thay tai khoan can cap nhat.",
      message: null
    });
  }

  user.MatKhau = await bcrypt.hash(newPassword, 10);
  user.TrangThai = "Hoat dong";
  await user.save();

  return res.render("system/forgot-password", {
    pageTitle: "Quen mat khau",
    error: null,
    message: "Da cap nhat mat khau moi. Ban co the quay lai dang nhap."
  });
};
