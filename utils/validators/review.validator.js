const { check } = require("express-validator");
const validatorMiddleware = require("../../middlewares/validator.middleware");
const User = require("../../models/user.model");

exports.createReviewValidator = [
  check("message").notEmpty().withMessage("message Is required"),
  check("user")
    .notEmpty()
    .withMessage("user Is required")
    .isMongoId()
    .withMessage("Invalid user Id Format")
    .custom((userId) =>
      User.findById(userId).then((user) => {
        if (!user) {
          return Promise.reject(new Error(`No user for this id: ${userId}`));
        }
      })
    ),
  validatorMiddleware,
];

exports.updateReviewValidator = [
  check("message").optional(),
  check("user")
    .optional()
    .isMongoId()
    .withMessage("Invalid user Id Format")
    .custom((userId) =>
      User.findById(userId).then((user) => {
        if (!user) {
          return Promise.reject(new Error(`No user for this id: ${userId}`));
        }
      })
    ),
  validatorMiddleware,
];
