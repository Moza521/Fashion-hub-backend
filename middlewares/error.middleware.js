const ApiError = require("../utils/apiError");
const logger = require("../utils/logger")

const sendErrorForDev = (err, res) =>
  res.status(err.statusCode).json({
    status: err.status,
    error: err,
    message: err.message,
    stack: err.stack,
  });

const sendErrorForPro = (err, res) =>
  res.status(err.statusCode).json({
    status: err.status,
    message: err.message,
  });

const handleJstInvalidSignature = () =>
  new ApiError("Invalid token, please login again...", 401);

const globalError = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || "error";

  logger.error(
    `Error Found | ${req.method} | ${req.originalUrl} | ${err.message}`,
    {
      stack: err.stack,
      user: req.user?.id,
      statusCode: err.status,
    }
  );

  if (process.env.NODE_ENV === "development") {
    if (err.name === "JsonWebTokenError") {
      err = handleJstInvalidSignature();
    }
    sendErrorForDev(err, res);
  } else {
    if (err.name === "JsonWebTokenError") {
      err = handleJstInvalidSignature();
    }
    sendErrorForPro(err, res);
  }
};

module.exports = globalError;
