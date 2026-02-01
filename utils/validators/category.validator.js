const { check, body } = require("express-validator");
const validatorMiddleware = require("../../middlewares/validator.middleware");
const { default: slugify } = require("slugify");

exports.createCategoryValidator = [
  check("name")
    .notEmpty()
    .withMessage("Category Name required")
    .isLength({ min: 3 })
    .withMessage("Too Short Category Name")
    .isLength({ max: 32 })
    .withMessage("Too Long Category Name")
    .custom((val, { req }) => {
      req.body.slug = slugify(val);
      return true;
    }),
  validatorMiddleware,
];

exports.updateCategoryValidator = [
  body("name")
    .optional()
    .isLength({ min: 3 })
    .withMessage("Too Short Category Name")
    .isLength({ max: 32 })
    .withMessage("Too Long Category Name")
    .custom((val, { req }) => {
      req.body.slug = slugify(val);
      return true;
    }),
  validatorMiddleware,
];
