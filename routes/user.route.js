const express = require("express");
const {
  getUsers,
  createUser,
  getUser,
  createAddress,
  deleteAddress,
  updateAddress,
  deleteUser,
  updateUser,
  changePassword,
} = require("../services/user.service");
const { authenticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const { createUserValidator } = require("../utils/validators/auth.validator");
const router = express.Router();

router.post("/", createUserValidator, createUser("user"));
router.put("/change-password", authenticate, changePassword);
router.put("/admin/:id", updateUser("admin"));
router.put("/:id", updateUser("user"));
router.post(
  "/admin",
  authenticate,
  authorize("admin"),
  createUserValidator,
  createUser("admin"),
);
router.get("/", authenticate, authorize("admin"), getUsers);
router.get("/:id", getUser);
router.post("/:id", createAddress);
router.delete("/:userId/address/:addressId", deleteAddress);
router.delete("/:userId", deleteUser);
router.put("/:userId", updateAddress);
module.exports = router;
