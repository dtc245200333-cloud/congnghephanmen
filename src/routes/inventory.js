const express = require("express");
const inventoryController = require("../controllers/inventoryController");
const { authorizeRoles } = require("../middleware/auth");

const router = express.Router();

router.get("/imports/create", authorizeRoles("Quan ly", "Nhan vien kho", "Nhan vien ban hang"), inventoryController.createImport);
router.post("/imports/create", authorizeRoles("Quan ly", "Nhan vien kho", "Nhan vien ban hang"), inventoryController.storeImport);
router.get("/exports/create", authorizeRoles("Nhan vien ban hang"), inventoryController.createExport);
router.post("/exports/create", authorizeRoles("Nhan vien ban hang"), inventoryController.storeExport);
router.get("/transactions", authorizeRoles("Quan ly", "Nhan vien kho", "Nhan vien ban hang"), inventoryController.transactions);
router.get("/batches", authorizeRoles("Quan ly", "Nhan vien kho"), inventoryController.batches);

module.exports = router;
