const mongoose = require("mongoose");

const purchaseSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    clientSnapshot: {
      name: String,
      email: String,
      mobile: String,
      address: {
        addressType: { type: String, enum: ["Home", "Office"] },
        governorate: String,
        city: String,
        street: String,
        building: String,
        floor: String,
      },
    },
    products: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        color: { type: String },
        size: { type: String },
        quantity: { type: Number, default: 1 },
      },
    ],
    totalPrice: {
      type: Number,
    },
    units: {
      type: Number,
    },
    purchasedAt: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: [
        "pending",
        "processing",
        "ready",
        "shipped",
        "received",
        "refused",
        "cancelled",
      ],
      default: "pending",
    },
    deliveryDate: {
      type: Date,
    },
    returnRequest: {
      isRequested: { type: Boolean, default: false },
      requestDate: Date,
      reason: String,
      adminNotes: String,
      status: {
        type: String,
        enum: ["pending", "approved", "rejected"],
        default: "pending",
      },
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Purchase", purchaseSchema);
