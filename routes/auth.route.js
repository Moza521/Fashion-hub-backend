const express = require("express");
const { login } = require("../services/auth.service");
const router = express.Router();

const { loginValidator } = require("../utils/validators/auth.validator");

router.post("/", loginValidator, login);

module.exports = router;
