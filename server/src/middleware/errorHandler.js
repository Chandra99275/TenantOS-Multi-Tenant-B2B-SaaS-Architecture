import config from "../config/environment.js";

const errorHandler = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  let statusCode = error.statusCode || error.status || 500;
  let message = error.message || "Internal server error.";

  if (error.name === "ValidationError") {
    statusCode = 400;
    message = "Database validation failed.";
  }

  if (error.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource identifier.";
  }

  if (error.code === 11000) {
    statusCode = 409;
    message = "A record with this information already exists.";
  }

  if (error.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid authentication token.";
  }

  if (error.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Authentication token has expired.";
  }

  const response = {
    success: false,
    message:
      config.NODE_ENV === "production" && statusCode >= 500
        ? "Internal server error."
        : message,
  };

  if (config.NODE_ENV !== "production") {
    response.stack = error.stack;
  }

  console.error({
    timestamp: new Date().toISOString(),
    method: req.method,
    path: req.originalUrl,
    statusCode,
    error: message,
  });

  res.status(statusCode).json(response);
};

export default errorHandler;