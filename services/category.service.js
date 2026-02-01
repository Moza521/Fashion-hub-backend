const Category = require("../models/category.model");
const catchAsync = require("../utils/catch-async");
const ApiError = require("../utils/apiError");
const logger = require("../utils/logger");


exports.createCategory = catchAsync(async (req, res, next) => {
  const { name, slug } = req.body;
  const category = await Category.create({
    name,
    slug,
    image: req.file.filename,
  });
  logger.info("Create Category");
  res
    .status(201)
    .json({ message: "Category Created Successfully", data: category });
});

exports.getCategories = catchAsync(async (req, res, next) => {
  logger.info("Get All Categories");
  const categories = await Category.find({}).populate("subcategories");
  res.status(200).json({ message: "List Of All Categories", data: categories });
});

exports.getCategory = catchAsync(async (req, res, next) => {
  const { slug } = req.params;
  const category = await Category.findOne({ isDeleted: false, slug }).populate("subcategories");
  if (!category) {
    return next(
      new ApiError(`No Category For This Slug ${req.params.slug}`, 404),
    );
  }
  logger.info("Get One Category");
  res.status(200).json({ message: "One Category", data: category });
});

exports.deleteCategory = catchAsync(async (req, res, next) => {
  const { slug } = req.params;
  const category = await Category.findOneAndUpdate(
    { slug, isDeleted: false },
    { isDeleted: true },
    { new: true },
  );
  if (!category) {
    return next(
      new ApiError(`No Category For This Slug ${req.params.slug}`, 404),
    );
  }
  logger.info("Delete Category");
  res.status(200).json({ message: "Deleted Successfully", data: category });
});

exports.updateCategory = catchAsync(async (req, res, next) => {
  const { slug } = req.params;
  const { name } = req.body;
  const category = await Category.findOneAndUpdate(
    { slug, isDeleted: false },
    { name, image: req.file.filename },
    { new: true },
  );
  if (!category) {
    return next(
      new ApiError(`No Category For This Slug ${req.params.slug}`, 404),
    );
  }
  logger.info("update Category");
  res.status(200).json({ message: "Updated Successfully", data: category });
});
