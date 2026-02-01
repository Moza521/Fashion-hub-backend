const express = require("express");
const dotenv = require("dotenv");
dotenv.config({ path: "config.env" });
const corsMiddleware = require("./middlewares/cors.middleware");
const app = express();
app.use(corsMiddleware);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const dbConnection = require("./config/database");
const globalError = require("./middlewares/error.middleware");
const ApiError = require("./utils/apiError");
dbConnection();
app.use('/uploads', express.static('uploads'))

app.use("/api/v1/category", require("./routes/category.route"));
app.use("/api/v1/user", require("./routes/user.route"));
app.use("/api/v1/report", require("./routes/report.route"));
app.use("/api/v1/auth", require("./routes/auth.route"));
app.use("/api/v1/subCategory", require("./routes/subCategory.route"));
app.use("/api/v1/product", require("./routes/product.route"));
app.use("/api/v1/purchase", require("./routes/purchase.route"));
app.use("/api/v1/cart", require("./routes/cart.route"));
app.use("/api/v1/about", require("./routes/about.route"));
app.use("/api/v1/contact", require("./routes/contact.route"));
app.use("/api/v1/review", require("./routes/review.route"));
app.use("/api/v1/FAQ", require("./routes/FAQ.route"));

app.use((req, res, next) => {
  next(new ApiError(`Can't Find ${req.originalUrl} On This Server`, 404));
});

app.use(globalError);

const PORT = process.env.PORT || 3000;
const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

process.on("unhandledRejection", (err) => {
  console.log(`unhandledRejection: ${err.name} | ${err.message}`);
  server.close(() => {
    console.error("Shutting down the server...");
    process.exit(1);
  });
});
