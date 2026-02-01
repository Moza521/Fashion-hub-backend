const express = require("express");
const {
  createSubCategory,
  getSubCategories,
  getSubCategory,
  updateSubCategory,
  deleteSubCategory,
  getSubCategoriesByCategory,
} = require("../services/subCategory.service");
const router = express.Router();

const { authenticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const {
  createSubCategoryValidator,
  updateSubCategoryValidator,
  getSubCategoriesByCategoryValidator,
} = require("../utils/validators/subCategory.validator");

router.get(
  "/:categoryId/subCategories",
  getSubCategoriesByCategoryValidator,
  getSubCategoriesByCategory
);
router.get("/:slug", getSubCategory);
router.get("/", getSubCategories);
router.post(
  "/",
  authenticate,
  authorize("admin"),
  createSubCategoryValidator,
  createSubCategory
);
router.put(
  "/:slug",
  authenticate,
  authorize("admin"),
  updateSubCategoryValidator,
  updateSubCategory
);
router.delete("/:slug", authenticate, authorize("admin"), deleteSubCategory);

module.exports = router;
