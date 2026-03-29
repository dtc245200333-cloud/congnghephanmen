const jwt = require("jsonwebtoken");

const { models } = require("../database");

const COOKIE_NAME = "freshcare_token";
const interchangeableRoles = ["Quan ly", "Nhan vien ban hang"];

async function attachCurrentUser(req, res, next) {
  const token = req.cookies[COOKIE_NAME];
  if (!token) {
    res.locals.currentUser = null;
    return next();
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || "freshcare_secret_key_change_me");
    const user = await models.User.findByPk(payload.userId);
    req.user = user;
    res.locals.currentUser = user;
  } catch (error) {
    res.clearCookie(COOKIE_NAME);
    res.locals.currentUser = null;
  }

  return next();
}

function requireAuth(req, res, next) {
  if (!req.user) {
    return res.redirect("/login");
  }

  return next();
}

function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.redirect("/login");
    }

    const expandedAllowedRoles = new Set(allowedRoles);
    if (allowedRoles.some((role) => interchangeableRoles.includes(role))) {
      interchangeableRoles.forEach((role) => expandedAllowedRoles.add(role));
    }

    if (expandedAllowedRoles.size && !expandedAllowedRoles.has(req.user.VaiTro)) {
      return res.status(403).render("errors/403", {
        pageTitle: "403 - Khong co quyen truy cap",
        activeMenu: "",
        message: `Vai tro ${req.user.VaiTro} khong duoc phep truy cap chuc nang nay.`
      });
    }

    return next();
  };
}

function redirectIfAuthenticated(req, res, next) {
  if (req.user) {
    return res.redirect("/");
  }

  return next();
}

function signAuthToken(user) {
  return jwt.sign(
    {
      userId: user.MaNhanVien,
      username: user.TenDangNhap,
      role: user.VaiTro
    },
    process.env.JWT_SECRET || "freshcare_secret_key_change_me",
    { expiresIn: process.env.JWT_EXPIRES_IN || "8h" }
  );
}

module.exports = {
  COOKIE_NAME,
  attachCurrentUser,
  requireAuth,
  authorizeRoles,
  redirectIfAuthenticated,
  signAuthToken
};
