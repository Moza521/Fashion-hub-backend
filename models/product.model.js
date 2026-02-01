const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      required: [true, "Name Is Required"],
      unique: [true, "Name Must Be Unique"],
      minlength: [5, "Too Short Product Title"],
      maxlength: [100, "Too Long Product Title"],
    },
    slug: {
      type: String,
      lowercase: true,
      required: [true, "slug is required"],
      unique: [true, "slug must be unique"],
    },
    description: {
      type: String,
      minlength: [10, "Too Short Product Description"],
      maxlength: [1000, "Too Long Product Description"],
    },
    price: {
      type: Number,
      trim: true,
      required: [true, "Product Price Is Required"],
      max: [5000, "Too Long Product Price"],
    },
    imgURI: {
      type: String,
    },
    stock: {
      type: Number,
      required: [true, "Product quantity is Required"],
    },
    sold: {
      type: Number,
      default: 0,
    },
    variants: [
      {
        color: String,
        size: String,
        numOfStock: {
          type: Number,
          default: 0,
        },
      },
    ],
    isDeleted: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
    },
    subCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SubCategory",
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Product", productSchema);
