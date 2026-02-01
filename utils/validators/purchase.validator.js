const { check } = require("express-validator");
const validatorMiddleware = require("../../middlewares/validator.middleware");
const { default: slugify } = require("slugify");

exports.createPurchaseValidator = [
  check("title")
    .notEmpty()
    .withMessage("title required")
    .custom((val, { req }) => {
      req.body.slug = slugify(val);
      return true;
    }),
  check("description").notEmpty().withMessage("description required"),
  validatorMiddleware,
];

exports.updatePurchaseValidator = [
  check("title")
    .optional()
    .custom((val, { req }) => {
      req.body.slug = slugify(val);
      return true;
    }),
  check("description").optional(),
  validatorMiddleware,
];
