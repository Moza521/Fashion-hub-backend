const express = require("express");
const {
  createFAQ,
  getFAQS,
  updateFAQ,
  deleteFAQ,
  getFAQ,
} = require("../services/FAQ.service");
const router = express.Router();

const { authenticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const {
  createFAQValidator,
  updateFAQValidator,
} = require("../utils/validators/FAQ.validator");

router.post(
  "/",
  authenticate,
  authorize("admin"),
  createFAQ
);
router.get("/:id", getFAQ);
router.get("/", getFAQS);
router.put(
  "/:id",
  authenticate,
  authorize("admin"),
  updateFAQ
);

router.delete("/:id", authenticate, authorize("admin"), deleteFAQ);

module.exports = router;
