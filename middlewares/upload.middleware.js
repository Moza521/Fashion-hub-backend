const multer = require("multer");
const path = require("path");

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLocaleLowerCase();
  const allowed = [".jpg", ".png", ".jpeg"];
  if (!allowed.includes(ext)) {
    return cb(new Error("Only Images Allowed"));
  }
  cb(null, true);
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "_" + file.originalname);
  },
});

const MB = 1024 * 1024;
const upload = multer({
  fileFilter,
  storage,
  limits: 2 * MB,
});

module.exports = { upload };
