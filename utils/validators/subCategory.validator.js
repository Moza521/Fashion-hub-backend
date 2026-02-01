const { check } = require("express-validator");
const validatorMiddleware = require("../../middlewares/validator.middleware");
const Category = require("../../models/category.model");
const { default: slugify } = require("slugify");

exports.createSubCategoryValidator = [
  check("name")
    .notEmpty()
    .withMessage("Name Is required")
    .isLength({ min: 2 })
    .withMessage("Too Short SubCategory Name")
    .isLength({ max: 32 })
    .withMessage("Too Long SubCategory Name")
    .custom((val, { req }) => {
      req.body.slug = slugify(val);
      return true;
    }),
  check("category")
    .notEmpty()
    .withMessage("category Is required")
    .isMongoId()
    .withMessage("Invalid Category Id Format")
    .custom((categoryId, {req}) =>
      Category.findById(categoryId).then((category) => {
        if (!category) {
          return Promise.reject(
            new Error(`No category for this id: ${categoryId}`)
          );
        } else {
          req.body.slug = category.name + req.body.slug
        }
      })
    ),
  validatorMiddleware,
];

exports.updateSubCategoryValidator = [
  check("name")
    .optional()
    .isLength({ min: 2 })
    .withMessage("Too Short SubCategory Name")
    .isLength({ max: 32 })
    .withMessage("Too Long SubCategory Name")
    .custom((val, { req }) => {
      req.body.slug = slugify(val);
      return true;
    }),
  check("category")
    .optional()
    .isMongoId()
    .withMessage("Invalid Category Id Format")
    .custom((categoryId) =>
      Category.findById(categoryId).then((category) => {
        if (!category) {
          return Promise.reject(
            new Error(`No category for this id: ${categoryId}`)
          );
        }
      })
    ),
  validatorMiddleware,
];

exports.getSubCategoriesByCategoryValidator = [
  check("categoryId")
    .notEmpty()
    .isMongoId()
    .withMessage("Invalid Category Id Format")
    .custom((categoryId) =>
      Category.findById(categoryId).then((categoryId) => {
        if (!categoryId) {
          return Promise.reject(
            new Error(`No category for this id: ${categoryId}`)
          );
        }
      })
    ),
  validatorMiddleware,
];
