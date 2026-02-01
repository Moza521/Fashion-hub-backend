const { check } = require("express-validator");
const validatorMiddleware = require("../../middlewares/validator.middleware");

exports.createFAQValidator = [
  check("question")
    .notEmpty()
    .withMessage("question required")
    .custom((val, { req }) => {
      req.body.slug = slugify(val);
      return true;
    }),
  check("answer").notEmpty().withMessage("answer required"),
  validatorMiddleware,
];

exports.updateFAQValidator = [
  check("question")
    .optional()
    .custom((val, { req }) => {
      req.body.slug = slugify(val);
      return true;
    }),
  check("answer").optional(),
  validatorMiddleware,
];
