const jwt = require("jsonwebtoken");
const User = require("../models/user.model");
const ApiError = require("../utils/apiError");
const logger = require("../utils/logger");
const Cart = require("../models/cart.model");

const signToken = (user) => {
  return jwt.sign(
    { _id: user.id, role: user.role, name: user.name },
    process.env.JWT_SECRET_KEY,
    { expiresIn: process.env.JWT_EXPIRE_TIME }
  );
};

// exports.login = async (req, res) => {
//   const { email, password } = req.body;
//   const user = await User.findOne({ email });
//   if (!user) {
//     return res.status(401).json({ message: "Invalid Email Or Password" });
//   }
//   if (await user.correctPassword(password)) {
//     const token = signToken(user);
//     logger.info("User Login");
//     return res.status(200).json({ message: "Your Are Logged in", token });
//   }
//   return res.status(401).json({ message: "Invalid Email Or Password" });
// };

exports.login = async (req, res, next) => {
  const { email, password, guestId } = req.body;
  const user = await User.findOne({ email });
  if (!user) {
    return next(new ApiError("Invalid Email Or Password", 401));
  }
  const correctPass = await user.correctPassword(password);
  if (!correctPass) {
    return next(new ApiError("Invalid Email Or Password", 401));
  }
  const token = signToken(user);
  logger.info("User Login");

  if (user) {
    const guestCart = await Cart.findOne({ guestId: guestId });
    console.log(guestCart);
    
    if (guestCart) {
      let userCart = await Cart.findOne({ userId: user._id });

      if (!userCart) {
        guestCart.userId = user._id;
        guestCart.guestId = null;
        await guestCart.save();
      } else {
        guestCart.items.forEach((guestItem) => {
          const existingItem = userCart.items.find((i) =>
            i.productId.equals(guestItem.productId)
          );
          if (existingItem) {
            existingItem.quantity += guestItem.quantity;
          } else {
            userCart.items.push(guestItem);
          }
        });
        await userCart.save();
        await Cart.deleteOne({ guestId: guestId });
      }
    }
  }
  return res.status(200).json({ message: "Your Are Logged in", token });
};
