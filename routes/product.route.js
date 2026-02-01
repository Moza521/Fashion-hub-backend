const express = require("express");
const {
  getProduct,
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductsBySubCategory,
  getHomeData,
  updateSeason,
  relatedProducts,
  getProductsByCategory,
  updateImage,
  getUnActiveProducts,
  updateBulkSeason,
  updateAllSeason,
  searchProducts,
} = require("../services/product.service");
const router = express.Router();
const { upload } = require("../middlewares/upload.middleware");
const { authenticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const {
  createProductValidator,
  updateProductValidator,
  getProductsBySubCategoryValidator,
} = require("../utils/validators/product.validator");

router.get("/search", searchProducts);

router.get("/subCategory/:subCategoryId/products", getProductsBySubCategoryValidator, getProductsBySubCategory);
router.get("/:categoryId/products", getProductsByCategory);
router.get("/all-products", authenticate, authorize("admin"), getProducts);
router.get(
  "/unActive-products",
  authenticate,
  authorize("admin"),
  getUnActiveProducts,
);
router.get("/:slug", getProduct);
router.get("/related/:id", relatedProducts);
router.get("/", getHomeData);
router.post(
  "/",
  authenticate,
  authorize("admin"),
  upload.single("image"),
  createProductValidator,
  createProduct,
);

router.put(
  "/season/bulk/all",
  authenticate,
  authorize("admin"),
  updateBulkSeason,
);

router.put(
  "/updateAllSeason",
  authenticate,
  authorize("admin"),
  updateAllSeason,
);

router.put(
  "/:slug",
  authenticate,
  authorize("admin"),
  upload.single('image'),
  updateProductValidator,
  updateProduct,
);

router.put("/season/:slug", authenticate, authorize("admin"), updateSeason);

router.delete("/:slug", authenticate, authorize("admin"), deleteProduct);

module.exports = router;
