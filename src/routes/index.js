const express = require("express");

const authController = require("../controllers/authController");
const homeController = require("../controllers/homeController");
const systemRoutes = require("./system");
const masterRoutes = require("./master");
const inventoryRoutes = require("./inventory");
const reportingRoutes = require("./reporting");
const { requireAuth, redirectIfAuthenticated } = require("../middleware/auth");

const router = express.Router();

router.get("/login", redirectIfAuthenticated, authController.showLogin);
router.post("/login", redirectIfAuthenticated, authController.login);
router.get("/forgot-password", redirectIfAuthenticated, authController.showForgotPassword);
router.post("/forgot-password", redirectIfAuthenticated, authController.resetPassword);
router.get("/system/login", redirectIfAuthenticated, (req, res) => res.redirect("/login"));
router.post("/logout", requireAuth, authController.logout);

router.get("/", requireAuth, homeController.index);
router.use("/system", requireAuth, systemRoutes);
router.use("/master", requireAuth, masterRoutes);
router.use("/inventory", requireAuth, inventoryRoutes);
router.use("/reporting", requireAuth, reportingRoutes);

module.exports = router;
