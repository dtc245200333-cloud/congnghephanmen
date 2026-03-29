const express = require("express");
const systemController = require("../controllers/systemController");
const { authorizeRoles } = require("../middleware/auth");

const router = express.Router();

router.get("/users", authorizeRoles("Quan ly"), systemController.users);
router.get("/users/create", authorizeRoles("Quan ly"), systemController.createUserForm);
router.get("/users/:id/view", authorizeRoles("Quan ly"), systemController.viewUser);
router.get("/users/:id/edit", authorizeRoles("Quan ly"), systemController.editUserForm);
router.post("/users", authorizeRoles("Quan ly"), systemController.createUser);
router.post("/users/:id/update", authorizeRoles("Quan ly"), systemController.updateUser);
router.post("/users/:id/delete", authorizeRoles("Quan ly"), systemController.deleteUser);
router.get("/change-password", systemController.changePassword);
router.post("/change-password", systemController.updatePassword);

module.exports = router;
