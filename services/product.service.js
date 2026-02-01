const Product = require("../models/product.model");
const catchAsync = require("../utils/catch-async");
const ApiError = require("../utils/apiError");
const logger = require("../utils/logger");
const Category = require("../models/category.model");
const { getPaginatedData } = require("./pagination.helper");

exports.createProduct = catchAsync(async (req, res, next) => {
  const {
    name,
    slug,
    description,
    price,
    // stock,
    category,
    subCategory,
    variants,
  } = req.body;
  console.log(variants);
  const totalStock = variants
    ? variants.reduce((acc, curr) => acc + Number(curr.numOfStock), 0)
    : 0;
  
  const product = await Product.create({
    name,
    slug,
    description,
    price,
    stock: totalStock,
    variants,
    category,
    subCategory,
    imgURI: req.file?.filename,
  });
  logger.info("Create Product");
  res
    .status(201)
    .json({ message: "Product Created Successfully", data: product });
});

exports.getProducts = catchAsync(async (req, res, next) => {
  const query = { isDeleted: false, isActive: true };
  const populate = { path: "category", select: "name _id" };

  const result = await getPaginatedData(Product, query, req, populate);

  res.status(200).json({
    message: "List Of Active Products",
    ...result,
  });
});

exports.getUnActiveProducts = catchAsync(async (req, res, next) => {
  const query = { isDeleted: false, isActive: false };

  const result = await getPaginatedData(Product, query, req);

  res.status(200).json({
    message: "List Of UnActive Products",
    ...result,
  });
});

exports.getProduct = catchAsync(async (req, res, next) => {
  const { slug } = req.params;

  const product = await Product.findOne({ isDeleted: false, slug })
    .populate({ path: "category", select: "name" })
    .populate({ path: "subCategory", select: "name" });

  if (!product) {
    return next(new ApiError(`No Product For This Slug ${slug}`, 404));
  }

  logger.info("Get One Product");
  res.status(200).json({ message: "One Product", data: product });
});

exports.deleteProduct = catchAsync(async (req, res, next) => {
  const { slug } = req.params;
  const product = await Product.findOneAndUpdate(
    { slug, isDeleted: false },
    { isDeleted: true },
    { new: true },
  );
  if (!product) {
    return next(new ApiError(`No Product For This Slug ${slug}`, 404));
  }
  logger.info("Delete Product");
  res.status(200).json({ message: "Deleted Successfully" });
});

exports.updateProduct = catchAsync(async (req, res, next) => {
  const { slug } = req.params;
  let { name, description, price, category, subCategory, variants } = req.body;

  if (variants && typeof variants === 'string') {
    variants = JSON.parse(variants);
  }

  let updateData = { name, description, price, category, subCategory, variants };
  
  if (variants) {
    updateData.stock = variants.reduce((acc, curr) => acc + Number(curr.numOfStock), 0);
  }

  if (req.file) {
    updateData.imgURI = req.file.filename;
  }

  const product = await Product.findOneAndUpdate(
    { slug, isDeleted: false },
    updateData,
    { new: true, runValidators: true }
  );

  if (!product) {
    return next(new ApiError(`No Product For This Slug ${slug}`, 404));
  }

  logger.info(`Update Product: ${product.name}`);
  res.status(200).json({ message: "Updated Successfully", data: product });
});

exports.getProductsBySubCategory = catchAsync(async (req, res, next) => {
  const { subCategoryId } = req.params;

  const Products = await Product.find({
    isDeleted: false,
    subCategory: subCategoryId,
    isActive: true,
  });
  // if (Products.length === 0) {
  //   return next(
  //     new ApiError(`No Products For This subCategoryId ${subCategoryId}`, 404),
  //   );
  // }
  logger.info("Get Products By SubCategory");

  res.status(200).json({
    results: Products.length,
    data: Products,
  });
});

exports.getHomeData = catchAsync(async (req, res, next) => {
  const categories = await Category.find({
    name: { $in: ["Men", "Women"] },
  }).select("name _id");
  const menCat = categories.find((cat) => cat.name === "Men");
  const womenCat = categories.find((cat) => cat.name === "Women");

  const [bestSellersForMen, bestSellersForWomen, menNew, womenNew] =
    await Promise.all([
      menCat
        ? Product.find({
            category: menCat._id,
            isActive: true,
            isDeleted: false,
          })
            .sort({ sold: -1 })
            .limit(8)
        : [],

      womenCat
        ? Product.find({
            category: womenCat._id,
            isActive: true,
            isDeleted: false,
          })
            .sort({ sold: -1 })
            .limit(8)
        : [],

      menCat
        ? Product.find({
            category: menCat._id,
            isActive: true,
            isDeleted: false,
          })
            .sort({ createdAt: -1 })
            .limit(8)
        : [],

      womenCat
        ? Product.find({
            category: womenCat._id,
            isActive: true,
            isDeleted: false,
          })
            .sort({ createdAt: -1 })
            .limit(8)
        : [],
    ]);

  res.status(200).json({
    message: "Home Data",
    data: {
      bestSellersForMen,
      bestSellersForWomen,
      menNew,
      womenNew,
    },
  });
});

exports.updateSeason = catchAsync(async (req, res) => {
  const slug = req.params.slug;
  const product = await Product.findOne({ slug });
  if (!product) {
    return next(new ApiError(`No Product For This Slug ${slug}`, 404));
  }

  product.isActive = !product.isActive;
  await product.save();

  res.json({
    message: `Product is now ${product.isActive ? "Visible" : "Hidden"}`,
    product,
  });
});

exports.updateBulkSeason = catchAsync(async (req, res) => {
  const { slugs } = req.body;

  if (!slugs || !Array.isArray(slugs)) {
    return next(new ApiError("Please provide an array of slugs", 400));
  }

  await Product.updateMany({ isDeleted: false }, [
    { $set: { isActive: { $not: "$isActive" } } },
  ]);

  res.json({ message: "Bulk update successful" });
});

exports.updateAllSeason = catchAsync(async (req, res) => {
  const products = await Product.find({ isDeleted: false });

  for (let product of products) {
    product.isActive = !product.isActive;
    await product.save();
  }

  res.json({ message: "All update successful" });
});

exports.relatedProducts = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const product = await Product.findOne({ _id: id, isDeleted: false });
  if (!product) {
    return next(new ApiError(`No Product For This Id ${id}`, 404));
  }
  const relatedProducts = await Product.find({
    category: product.category,
    isDeleted: false,
    isActive: true,
    _id: { $ne: id },
  }).limit(4);
  res.status(200).json({
    message: "Related Products",
    data: relatedProducts,
  });
});

exports.getProductsByCategory = catchAsync(async (req, res) => {
  const { categoryId } = req.params;
  const query = { isDeleted: false, category: categoryId, isActive: true };
  const populate = { path: "category", select: "name _id" };

  const result = await getPaginatedData(Product, query, req, populate);
  res.status(200).json({
    message: "List Of Products Collection",
    ...result,
  });
});

exports.searchProducts = catchAsync(async (req, res) => {
  const searchTerm = req.query.name;
  const products = await Product.find({
    name: { $regex: searchTerm, $options: "i" },
  });
  res.status(200).json(products);
});
