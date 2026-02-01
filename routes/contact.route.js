const express = require("express");
const {
  createContact,
  getContact,
  updateContact,
} = require("../services/contact.service");
const router = express.Router();

const { authenticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const {
  createContactValidator,
  updateContactValidator,
} = require("../utils/validators/contact.validator");

router.post(
  "/",
  authenticate,
  authorize("admin"),
  createContactValidator,
  createContact
);
router.get("/", getContact);
router.put(
  "/:id",
  authenticate,
  authorize("admin"),
  updateContactValidator,
  updateContact
);

module.exports = router;
