const express = require("express");
const {
  createAbout,
  getAbout,
  updateAbout,
  updateImage,
} = require("../services/about.service");
const router = express.Router();

const { authenticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const { upload } = require("../middlewares/upload.middleware");

const {
  createAboutValidator,
  updateAboutValidator,
} = require("../utils/validators/about.validator");

router.post(
  "/",
  authenticate,
  authorize("admin"),
  upload.single("image"),
  createAboutValidator,
  createAbout
);
router.get("/", getAbout);
router.put(
  "/image/:id",
  authenticate,
  authorize("admin"),
  upload.single("image"),
  updateImage
);
router.put(
  "/:id",
  authenticate,
  authorize("admin"),
  updateAboutValidator,
  updateAbout
);

module.exports = router;
