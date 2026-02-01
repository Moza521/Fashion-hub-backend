const FAQ = require("../models/FAQ.model");
const catchAsync = require("../utils/catch-async");
const ApiError = require("../utils/apiError");
const memoryCache = require("../utils/memory-cache");
const logger = require("../utils/logger");

cache_key = "faq";

exports.createFAQ = catchAsync(async (req, res) => {
  const { question, answer } = req.body;
  const faq = await FAQ.create({
    question,
    answer,
  });
  logger.info("Create FAQ");
  memoryCache.del(cache_key);
  res.status(201).json({ message: "FAQ Created Successfully", data: faq });
});

exports.getFAQS = catchAsync(async (req, res) => {
  const faqs = await FAQ.find({ isDeleted: false });
  logger.info("Get All FAQS");
  res.status(200).json({ message: "List Of All faqs", data: faqs });
});

exports.getFAQ = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const faq = await FAQ.findOne({ isDeleted: false, _id: id });
  if (!faq) {
    return next(new ApiError(`No FAQ For This ID ${id}`, 404));
  }
  logger.info("Get One FAQ");
  res.status(200).json({ message: "One FAQ", data: faq });
});

exports.deleteFAQ = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const faq = await FAQ.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { isDeleted: true },
    { new: true },
  );
  if (!faq) {
    return next(new ApiError(`No FAQ For This ID ${id}`, 404));
  }
  logger.info("Delete FAQ");
  res.status(200).json({ message: "Deleted Successfully" });
});

exports.updateFAQ = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const { question, answer } = req.body;
  const faq = await FAQ.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { question, answer },
    { new: true },
  );
  if (!faq) {
    return next(new ApiError(`No FAQ For This ID ${id}`, 404));
  }
  logger.info("Update FAQ");
  memoryCache.del(cache_key);
  res.status(200).json({ message: "Updated Successfully", data: faq });
});
