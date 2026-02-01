const { check } = require("express-validator");
const validatorMiddleware = require("../../middlewares/validator.middleware");
const Category = require("../../models/category.model");
const SupCategory = require("../../models/subCategory.model");
const { default: slugify } = require("slugify");

exports.createProductValidator = [
  check("name")
    .notEmpty()
    .withMessage("Product Name required")
    .isLength({ min: 5 })
    .withMessage("Too Short Product Title")
    .isLength({ max: 100 })
    .withMessage("Too Long Product Title")
    .custom((val, { req }) => {
      req.body.slug = slugify(val);
      return true;
    }),
  check("description")
    .notEmpty()
    .withMessage("Product description required")
    .isLength({ min: 10 })
    .withMessage("Too Short Product description")
    .isLength({ max: 1000 })
    .withMessage("Too Long Product description"),
  check("stock")
    .optional()
    .isNumeric()
    .withMessage("Product quantity must be a number"),
  check("price")
    .notEmpty()
    .withMessage("Product price required")
    .isNumeric()
    .withMessage("Product price must be a number"),
  check("sold")
    .optional()
    .isNumeric()
    .withMessage("Product sold must be a number"),
  check("image").custom((val, { req }) => {
    if (!req.file) {
      throw new Error("Image is required");
    }
    return true;
  }),
  check("category")
    .notEmpty()
    .withMessage("category is required")
    .isMongoId()
    .withMessage("Invalid Category Id Format")
    .custom((categoryId) =>
      Category.findById(categoryId).then((category) => {
        if (!category) {
          return Promise.reject(
            new Error(`No category for this id: ${categoryId}`),
          );
        }
      }),
    ),
  check("subCategory")
    .notEmpty()
    .withMessage("subCategory is required")
    .isMongoId()
    .withMessage("Invalid Category Id Format")
    .custom((subCategoryId) =>
      SupCategory.findById(subCategoryId).then((subCategory) => {
        if (!subCategory) {
          return Promise.reject(
            new Error(`No category for this id: ${subCategoryId}`),
          );
        }
      }),
    ),
  validatorMiddleware,
];

exports.updateProductValidator = [
  check("name")
    .optional()
    .isLength({ min: 10 })
    .withMessage("Too Short Product Title")
    .isLength({ max: 100 })
    .withMessage("Too Long Product Title"),
  check("description")
    .optional()
    .isLength({ min: 10 })
    .withMessage("Too Short Product description")
    .isLength({ max: 1000 })
    .withMessage("Too Long Product description"),
  check("stock")
    .optional()
    .isNumeric()
    .withMessage("Product quantity must be a number"),
  check("price")
    .optional()
    .isNumeric()
    .withMessage("Product price must be a number"),
  check("image").optional(),
  check("category")
    .optional()
    .isMongoId()
    .withMessage("Invalid Category Id Format")
    .custom((categoryId) =>
      Category.findById(categoryId).then((category) => {
        if (!category) {
          return Promise.reject(
            new Error(`No category for this id: ${categoryId}`),
          );
        }
      }),
    ),
  check("subCategory")
    .optional()
    .isMongoId()
    .withMessage("Invalid Category Id Format")
    .custom((subCategoryId) =>
      SupCategory.findById(subCategoryId).then((subCategory) => {
        if (!subCategory) {
          return Promise.reject(
            new Error(`No category for this id: ${subCategoryId}`),
          );
        }
      }),
    ),
  validatorMiddleware,
];

exports.getProductsBySubCategoryValidator = [
  check("subCategoryId")
    .notEmpty()
    .withMessage("subCategoryId Is Required")
    .isMongoId()
    .withMessage("Invalid subCategoryId Id Format")
    .custom((subCategoryId) =>
      SupCategory.findById(subCategoryId).then((subCategory) => {
        if (!subCategory) {
          return Promise.reject(
            new Error(`No category for this id: ${subCategoryId}`),
          );
        }
      }),
    ),
  validatorMiddleware,
];
