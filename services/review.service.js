const Review = require("../models/review.model");
const catchAsync = require("../utils/catch-async");
const ApiError = require("../utils/apiError");
const memoryCache = require("../utils/memory-cache");
const logger = require("../utils/logger");

cache_key = "review";

exports.createReview = catchAsync(async (req, res) => {
  const { message, user } = req.body;
  const review = await Review.create({
    message,
    user,
  });
  logger.info("Create Review");
  res
    .status(201)
    .json({ message: "Review Created Successfully", data: review });
});

exports.getAcceptedReviews = catchAsync(async (req, res) => {
  const reviews = await Review.find({
    isDeleted: false,
    status: "accept",
  }).populate("user");
  console.log(reviews);
  
  logger.info("Get All Reviews");
  res.status(200).json({ message: "List Of All Reviews", data: reviews });
});

exports.getAllReviews = catchAsync(async (req, res) => {
  const reviews = await Review.find({ isDeleted: false }).populate("user");
  logger.info("Get All Reviews");
  res.status(200).json({ message: "List Of All Reviews", data: reviews });
});

exports.getReview = catchAsync(async (req, res) => {
  const { id } = req.params;
  const review = await Review.findOne({ isDeleted: false, id });
  if (!review) {
    return next(new ApiError(`No Category For This id ${req.params.id}`, 404));
  }
  logger.info("Get One Review");
  res.status(200).json({ message: "One Review", data: review });
});

exports.deleteReview = catchAsync(async (req, res) => {
  const { id } = req.params;
  const review = await Review.findOneAndUpdate(
    { id, isDeleted: false },
    { isDeleted: true },
    { new: true },
  );
  if (!review) {
    return next(new ApiError(`No Review For This id ${req.params.id}`, 404));
  }
  logger.info("Delete Reviews");
  memoryCache.del(cache_key);
  res.status(200).json({ message: "Deleted Successfully" });
});

exports.updateReview = catchAsync(async (req, res) => {
  const { id } = req.params;
  const { message, user } = req.body;
  const review = await Review.findOneAndUpdate(
    { id, isDeleted: false },
    { message, user },
    { new: true },
  );
  if (!Review) {
    return next(new ApiError(`No Review For This id ${req.params.id}`, 404));
  }
  logger.info("Update Reviews");
  memoryCache.del(cache_key);
  res.status(200).json({ message: "Updated Successfully", data: review });
});

exports.updateReviewStatus = catchAsync(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  
  const review = await Review.findOneAndUpdate(
    { _id:id, isDeleted: false },
    { status },
    { new: true },
  );
  console.log(review);
  
  if (!Review) {
    return next(new ApiError(`No Review For This id ${req.params.id}`, 404));
  }
  logger.info("Update Reviews");
  memoryCache.del(cache_key);
  res.status(200).json({ message: "Updated Successfully", data: review });
});
