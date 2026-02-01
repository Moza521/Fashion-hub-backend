const express = require("express");
const {
  createReview,
  updateReview,
  deleteReview,
  getReview,
  getAllReviews,
  getAcceptedReviews,
  updateReviewStatus,
} = require("../services/review.service");
const router = express.Router();

const { authenticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const {
  createReviewValidator,
  updateReviewValidator,
} = require("../utils/validators/review.validator");

router.post(
  "/",
  authenticate,
  authorize("user"),
  createReviewValidator,
  createReview
);
router.get("/accepted", getAcceptedReviews);
router.get("/:id", getReview);
router.get("/", getAllReviews);
router.put(
  "/status/:id",
  authenticate,
  authorize("admin"),
  updateReviewValidator,
  updateReviewStatus
);

router.put(
  "/:id",
  authenticate,
  authorize("user"),
  updateReviewValidator,
  updateReview
);

router.delete("/:id", authenticate, deleteReview);

module.exports = router;
