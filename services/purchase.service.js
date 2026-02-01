const Purchase = require("../models/purchase.model");
const Product = require("../models/product.model");
const Cart = require("../models/cart.model");
const catchAsync = require("../utils/catch-async");
const ApiError = require("../utils/apiError");
const memoryCache = require("../utils/memory-cache");
const logger = require("../utils/logger");
const mongoose = require("mongoose");

cache_key = "purchase";

exports.createPurchase = catchAsync(async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  const { products: originalProducts, purchasedAt, clientSnapshot } = req.body;
  
  const filteredProducts = originalProducts.filter(item => !item.priceChange);

  if (filteredProducts.length === 0) {
    await session.abortTransaction();
    session.endSession();
    return next(new ApiError("No valid products to purchase", 400));
  }

  let calculatedTotalPrice = 0;
  let calculatedNumOfUnit = 0;
  let processedProducts = [];

  for (const item of filteredProducts) {
    const updatedProduct = await Product.findOneAndUpdate(
      {
        _id: item.productId._id,
        variants: { 
          $elemMatch: { 
            color: item.color, 
            size: item.size, 
            numOfStock: { $gte: item.quantity } 
          } 
        }
      },
      {
        $inc: {
          stock: -item.quantity,
          sold: item.quantity,  
          "variants.$[elem].numOfStock": -item.quantity
        }
      },
      {
        arrayFilters: [{ "elem.color": item.color, "elem.size": item.size }],
        new: true,
        session
      }
    );

    if (!updatedProduct) {
      await session.abortTransaction();
      session.endSession();
      return next(new ApiError(`Product ${item.productId.name} (${item.color}-${item.size}) Out Of Stock`, 400));
    }

    calculatedTotalPrice += updatedProduct.price * item.quantity;
    calculatedNumOfUnit += item.quantity;

    processedProducts.push({
      product: item.productId._id,
      quantity: item.quantity,
      price: updatedProduct.price,
      color: item.color, 
      size: item.size
    });
  }

  const purchase = await Purchase.create(
    [
      {
        clientSnapshot,
        user: req.user._id,
        products: processedProducts,
        totalPrice: calculatedTotalPrice,
        units: calculatedNumOfUnit,
        purchasedAt,
      },
    ],
    { session },
  );

  await Cart.deleteOne({ userId: req.user._id }, { session });
  
  await session.commitTransaction();
  session.endSession();
  
  res.status(201).json({ message: "Purchase Created Successfully", data: purchase[0] });
});

exports.updatePurchase = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { status } = req.body;

  let updateData = { status };

  if (status === "received") {
    updateData.deliveryDate = Date.now();
  }

  const purchase = await Purchase.findOneAndUpdate({ _id: id }, updateData, {
    new: true,
  });

  if (!purchase) {
    return next(new ApiError(`No Purchase For This Id ${id}`, 404));
  }

  logger.info("Status and DeliveryDate Updated");
  res.status(200).json({
    message: "Status Updated Successfully",
    data: purchase,
  });
});

exports.getOnePurchase = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const purchase = await Purchase.findOne({ _id: id })
    .populate("products.product")
    .populate("user");
  if (!purchase) {
    return next(new ApiError(`No Purchase For This User ${id}`, 404));
  }
  logger.info("Get user Purchases");
  res.status(200).json({ message: "User Purchases", data: purchase });
});

exports.getUserPurchases = catchAsync(async (req, res, next) => {
  const id = req.user._id;

  const purchases = await Purchase.find({ user: id }).populate(
    "products.product",
  );
  if (!purchases) {
    return next(new ApiError(`No Purchase For This User ${id}`, 404));
  }
  logger.info("Get user Purchases");
  res.status(200).json({ message: "User Purchases", data: purchases });
});

exports.getAllPurchases = catchAsync(async (req, res, next) => {
  logger.info("Get All Purchase");
  const purchases = await Purchase.find({}).populate("products.product");
  res.status(200).json({ message: "List Of All Purchase", data: purchases });
});

exports.cancelPurchase = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const purchase = await Purchase.findOneAndUpdate(
    { _id: id, status: { $in: ["pending", "processing"] } },
    { status: "cancelled" },
    { new: true },
  );
  if (!purchase) {
    return next(new ApiError(`No Purchase For This Id ${id}`, 404));
  }
  memoryCache.del(cache_key);
  logger.info("Cancel Purchase");
  res.status(200).json({ message: "Deleted Successfully" });
});

exports.refusedPurchase = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const purchase = await Purchase.findOneAndUpdate(
    { _id: id, status: { $nin: ["pending", "processing"] } },
    { status: "refused" },
    { new: true },
  );
  if (!purchase) {
    return next(new ApiError(`No Purchase For This Id ${id}`, 404));
  }
  memoryCache.del(cache_key);
  logger.info("Refused Purchase");
  res.status(200).json({ message: "Purchase Refused" });
});

exports.returnOrderRequest = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { reason } = req.body;

  const order = await Purchase.findById(id);
  if (!order) {
    return next(new ApiError(`No Purchase For This Id ${id}`, 404));
  }

  if (!canReturn(order)) {
    return next(
      new ApiError(
        "This order is not eligible for return (either not received or 14 days passed)",
        400,
      ),
    );
  }

  if (order.returnRequest && order.returnRequest.isRequested) {
    return next(
      new ApiError("Return has already been requested for this order", 400),
    );
  }

  const updatedPurchase = await Purchase.findByIdAndUpdate(
    id,
    {
      $set: {
        "returnRequest.isRequested": true,
        "returnRequest.requestDate": Date.now(),
        "returnRequest.reason": reason,
      },
    },
    { new: true },
  );

  logger.info("Return Order Request Processed");
  res.status(200).json({
    message: "Return request submitted successfully",
    data: updatedPurchase,
  });
});

const canReturn = (order) => {
  if (order.status !== "received") return false;

  const now = new Date();
  const deliveryDate = new Date(order.deliveryDate);

  const diffInTime = now.getTime() - deliveryDate.getTime();
  const diffInDays = diffInTime / (1000 * 3600 * 24);

  return diffInDays <= 14;
};

exports.adminReturnRequestUpdate = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { status } = req.body;

  let updateFields = { 
    "returnRequest.status": status 
  };

  if (status === 'approved') {
    updateFields.status = 'refused';

    const purchase = await Purchase.findById(id);
    if (!purchase) {
      return next(new ApiError(`No Purchase For This Id ${id}`, 404));
    }

    const updateStockPromises = purchase.products.map(item => {
      return Product.findByIdAndUpdate(
        item.product,
        { $inc: { stock: item.quantity, sold: -item.quantity } } 
      );
    });

    await Promise.all(updateStockPromises);
  }

  if (status === 'rejected') {
    updateFields.status = 'received';
  }

  const updatedPurchase = await Purchase.findOneAndUpdate(
    { _id: id },
    { $set: updateFields },
    { new: true }
  );

  if (!updatedPurchase) {
    return next(new ApiError(`No Purchase For This Id ${id}`, 404));
  }

  res.status(200).json({
    message: `Order return ${status} and stock updated`,
    data: updatedPurchase,
  });
});
