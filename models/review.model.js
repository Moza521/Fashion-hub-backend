const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    message: {
      type: String,
      trim: true,
      required: [true, "message is required"],
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: [
        "pending",
        "accept",
        "refused",
      ],
      default: "pending",
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Review", reviewSchema);
