const express = require("express");
const masterController = require("../controllers/masterController");
const { authorizeRoles } = require("../middleware/auth");

const router = express.Router();

router.get("/categories", authorizeRoles("Quan ly"), masterController.categories);
router.post("/categories", authorizeRoles("Quan ly"), masterController.createCategory);
router.post("/categories/:id/update", authorizeRoles("Quan ly"), masterController.updateCategory);
router.post("/categories/:id/delete", authorizeRoles("Quan ly"), masterController.deleteCategory);
router.get("/products", authorizeRoles("Quan ly"), masterController.products);
router.post("/products", authorizeRoles("Quan ly"), masterController.createProduct);
router.post("/products/:id/update", authorizeRoles("Quan ly"), masterController.updateProduct);
router.post("/products/:id/delete", authorizeRoles("Quan ly"), masterController.deleteProduct);
router.get("/suppliers", authorizeRoles("Quan ly"), masterController.suppliers);
router.post("/suppliers", authorizeRoles("Quan ly"), masterController.createSupplier);
router.post("/suppliers/:id/update", authorizeRoles("Quan ly"), masterController.updateSupplier);
router.post("/suppliers/:id/delete", authorizeRoles("Quan ly"), masterController.deleteSupplier);

module.exports = router;
