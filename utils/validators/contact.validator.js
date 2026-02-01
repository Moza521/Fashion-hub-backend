const { check } = require("express-validator");
const validatorMiddleware = require("../../middlewares/validator.middleware");

exports.createContactValidator = [
  check("title")
    .notEmpty()
    .withMessage("title required")
    .custom((val, { req }) => {
      req.body.slug = slugify(val);
      return true;
    }),
  check("description").notEmpty().withMessage("description required"),
  check("button").notEmpty().withMessage("button required"),
  validatorMiddleware,
];

exports.updateContactValidator = [
  check("title")
    .optional()
    .custom((val, { req }) => {
      req.body.slug = slugify(val);
      return true;
    }),
  check("description").optional(),
  check("button").optional(),
  validatorMiddleware,
];
