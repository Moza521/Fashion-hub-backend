const Cart = require("../models/cart.model");
const Product = require("../models/product.model");
const catchHandler = require("../utils/catch-async");
const ApiError = require("../utils/apiError");

exports.addToCart = catchHandler(async (req, res, next) => {
  const { productId, quantity, color, size, guestId, userId } = req.body;

  const product = await Product.findById(productId);
  if (!product) {
    return next(new ApiError(`No Product For This Id ${req.params.slug}`, 404));
  }
  const variant = product.variants.find(
    (v) => v.color === color && v.size === size,
  );
  if (!variant || variant.numOfStock < quantity) {
    return next(new ApiError(`Requested quantity not available in stock`, 400));
  }

  let query = [];
  if (userId) query.push({ userId });
  if (guestId) query.push({ guestId });

  let cart = await Cart.findOne({ $or: query });
  if (cart) {
    const itemIndex = cart.items.findIndex(
      (p) =>
        p.productId.toString() === productId &&
        p.color === color &&
        p.size === size,
    );
    if (itemIndex > -1) {
      cart.items[itemIndex].quantity += quantity;
    } else {
      cart.items.push({
        productId,
        quantity,
        color,
        size,
        priceAtAdded: product.price,
      });
    }
    await cart.save();
    return res.status(200).json(cart);
  } else {
    const newCart = await Cart.create({
      userId,
      guestId,
      items: [
        { productId, quantity, color, size, priceAtAdded: product.price },
      ],
    });
    return res.status(201).json(newCart);
  }
});

exports.getCart = catchHandler(async (req, res) => {
  const { guestId, userId } = req.query;

  let query = [];
  if (userId) query.push({ userId });
  if (guestId) query.push({ guestId });

  let cart = await Cart.findOne({ $or: query }).populate("items.productId");
  if (!cart) return res.status(200).json({ items: [] });

  cart.items.forEach((item) => {
    if (item.priceAtAdded !== item.productId.price) {
      item.priceChanged = true;
    } else {
      item.priceChanged = false;
    }
  });

  await cart.save();
  res.status(200).json(cart);
});

exports.getCarts = catchHandler(async (req, res) => {
  let cart = await Cart.find({}).populate("userId");

  res.status(200).json({ message: "success", data: cart });
});

exports.updateQuantity = catchHandler(async (req, res, next) => {
  const { productId, quantity } = req.body;
  const { guestId, userId } = req.query;

  let query = [];
  if (userId) query.push({ userId });
  if (guestId) query.push({ guestId });

  let cart = await Cart.findOne({ $or: query });
  const item = cart.items.find((i) => i.productId.toString() === productId);

  if (item) {
    item.quantity = quantity;
    await cart.save();
    res.status(200).json(cart);
  } else {
    return next(new ApiError("Item not found in cart", 404));
  }
});

exports.updatePrice = catchHandler(async (req, res, next) => {
  const { productId, price } = req.body;
  const { guestId, userId } = req.query;

  let query = [];
  if (userId) query.push({ userId });
  if (guestId) query.push({ guestId });

  let cart = await Cart.findOne({ $or: query });
  const item = cart.items.find((i) => i.productId.toString() === productId);

  if (item) {
    item.priceAtAdded = price;
    item.priceChanged = false;
    await cart.save();
    res.status(200).json(cart);
  } else {
    return next(new ApiError("Item not found in cart", 404));
  }
});

exports.removeItem = catchHandler(async (req, res) => {
  const { guestId, userId } = req.query;

  let query = [];
  if (userId) query.push({ userId });
  if (guestId) query.push({ guestId });
  let cart = await Cart.findOne({ $or: query });
  if (!cart) return res.status(200).json({ items: [] });

  cart.items = cart.items.filter(
    (i) => i.productId.toString() !== req.params.productId,
  );

  await cart.save();
  res.status(200).json({ message: "Item removed" });
});

exports.clearCart = catchHandler(async (req, res) => {
  const { guestId, userId } = req.query;
  let query = [];
  if (userId) query.push({ userId });
  if (guestId) query.push({ guestId });
  let cart = await Cart.deleteOne({ $or: query });
  res.status(200).json({ message: "Cart Cleared" });
});
