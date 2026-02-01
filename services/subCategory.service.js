const SubCategory = require("../models/subCategory.model");
const catchAsync = require("../utils/catch-async");
const ApiError = require("../utils/apiError");
const memoryCache = require("../utils/memory-cache");
const logger = require("../utils/logger");

cache_key = "subCategory";

exports.createSubCategory = catchAsync(async (req, res) => {
  const { name, slug, category } = req.body;
  const subCategory = await SubCategory.create({
    name,
    slug,
    category,
  });
  logger.info("Create SubCategories");
  memoryCache.del(cache_key);
  res
    .status(201)
    .json({ message: "SubCategory Created Successfully", data: subCategory });
});

exports.getSubCategories = catchAsync(async (req, res) => {
  const subCategories = await SubCategory.find({ isDeleted: false });
  const cashedSubCategories = memoryCache.get(cache_key);
  if (cashedSubCategories) {
    logger.warn("Get All Cached SubCategories");
    return res.status(200).json({
      message: "Cached SubCategories List",
      data: cashedSubCategories,
    });
  }
  logger.info("Get All SubCategories");
  memoryCache.set(cache_key, subCategories);
  res
    .status(200)
    .json({ message: "List Of All SubCategories", data: subCategories });
});

exports.getSubCategory = catchAsync(async (req, res) => {
  const { slug } = req.params;
  const subCategory = await SubCategory.findOne({ isDeleted: false, slug });
  if (!subCategory) {
    return next(new ApiError(`No SubCategory For This Slug ${slug}`, 404));
  }
  logger.info("Get One SubCategory");
  res.status(200).json({ message: "One SubCategory", data: subCategory });
});

exports.deleteSubCategory = catchAsync(async (req, res) => {
  const { slug } = req.params;
  const subCategory = await SubCategory.findOneAndUpdate(
    { slug, isDeleted: false },
    { isDeleted: true },
    { new: true },
  );
  if (!subCategory) {
    return next(
      new ApiError(`No Category For This Slug ${req.params.slug}`, 404),
    );
  }
  logger.info("Delete SubCategories");
  memoryCache.del(cache_key);
  res.status(200).json({ message: "Deleted Successfully" });
});

exports.updateSubCategory = catchAsync(async (req, res) => {
  const { slug } = req.params;
  const { name, category } = req.body;
  const subCategory = await SubCategory.findOneAndUpdate(
    { slug, isDeleted: false },
    { name, category },
    { new: true },
  );
  if (!subCategory) {
    return next(
      new ApiError(`No Category For This Slug ${req.params.slug}`, 404),
    );
  }
  logger.info("Update SubCategories");
  memoryCache.del(cache_key);
  res.status(200).json({ message: "Updated Successfully", data: subCategory });
});

exports.getSubCategoriesByCategory = catchAsync(async (req, res) => {
  const { categoryId } = req.params;
  const subCategories = await SubCategory.find({
    isDeleted: false,
    category: categoryId,
  });

  if (!subCategories) {
    return next(
      new ApiError(`No SubCategories For This categoryId ${categoryId}`, 404),
    );
  }
  logger.info("Get SubCategories By Category");
  res.status(200).json({
    results: subCategories.length,
    data: subCategories,
  });
});
