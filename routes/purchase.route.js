const express = require("express");
const {
  createPurchase,
  updatePurchase,
  getOnePurchase,
  getUserPurchases,
  getAllPurchases,
  cancelPurchase,
  refusedPurchase,
  returnOrderRequest,
  adminReturnRequestUpdate,
} = require("../services/purchase.service");
const router = express.Router();
const { authenticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");


router.post("/", authenticate, authorize("user"), createPurchase);
router.delete("/refused/:id", authenticate, authorize("user"), refusedPurchase);
router.delete("/cancel/:id", authenticate, cancelPurchase);
router.put("/return/:id", authenticate, authorize("user"), returnOrderRequest);
router.put("/adminReturn/:id", authenticate, authorize("admin"), adminReturnRequestUpdate);
router.put("/:id", authenticate, authorize("admin"), updatePurchase);
router.get("/user", authenticate, authorize("user"), getUserPurchases);
router.get("/:id", authenticate, getOnePurchase);
router.get("/", authenticate, authorize("admin"), getAllPurchases);

module.exports = router;
