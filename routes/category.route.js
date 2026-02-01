const express = require("express");
const {
  createCategory,
  getCategories,
  getCategory,
  deleteCategory,
  updateCategory,
} = require("../services/category.service");
const router = express.Router();

const { authenticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const { upload } = require("../middlewares/upload.middleware");

const {
  createCategoryValidator,
  updateCategoryValidator,
} = require("../utils/validators/category.validator");

router.post(
  "/",
  authenticate,
  authorize("admin"),
  upload.single("image"),
  createCategoryValidator,
  createCategory,
);
router.get("/", getCategories);
router.get("/:slug", getCategory);
router.put(
  "/:slug",
  authenticate,
  authorize("admin"),
  upload.single("image"),
  updateCategoryValidator,
  updateCategory,
);
router.delete("/:slug", authenticate, authorize("admin"), deleteCategory);

module.exports = router;
