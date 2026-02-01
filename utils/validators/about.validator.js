const { check } = require("express-validator");
const validatorMiddleware = require("../../middlewares/validator.middleware");
const { default: slugify } = require("slugify");

exports.createAboutValidator = [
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

exports.updateAboutValidator = [
  check("title")
    .optional()
    .custom((val, { req }) => {
      req.body.slug = slugify(val);
      return true;
    }),
  check("description").optional(),
  validatorMiddleware,
];
