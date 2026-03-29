const express = require("express");
const reportingController = require("../controllers/reportingController");
const { authorizeRoles } = require("../middleware/auth");

const router = express.Router();

router.get("/dashboard", reportingController.dashboard);
router.get("/stock", authorizeRoles("Quan ly"), reportingController.stock);
router.get("/waste", authorizeRoles("Quan ly", "Nhan vien kho"), reportingController.waste);
router.post("/waste", authorizeRoles("Quan ly", "Nhan vien kho"), reportingController.disposeWaste);

module.exports = router;
