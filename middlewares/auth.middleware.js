const jwt = require("jsonwebtoken");
const User = require("../models/user.model");
const catchAsync = require("../utils/catch-async");

exports.authenticate = catchAsync(async (req, res, next) => {
  const authHeaders = req.headers.authorization;
  if (!authHeaders?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "no token provided" });
  }
  const token = authHeaders.split(" ")[1];
  const decode = jwt.verify(token, process.env.JWT_SECRET_KEY);
  const user = await User.findById(decode._id);
  req.user = user;
  next();
});

