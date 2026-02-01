const mongoose = require("mongoose");

const subCategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      minLength: [2, "to short name"],
      maxLength: [32, "to long name"],
    },
    slug: {
      type: String,
      lowercase: true,
      unique: [true, "slug must be unique"],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "subCategory must be belong to parent category"],
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// subCategorySchema.pre('save', function (next) {
//   this.slug = slugify(this.name);
//   next();
// });

module.exports = mongoose.model("SubCategory", subCategorySchema);
