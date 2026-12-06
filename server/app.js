
import express from "express";
import helmet from "helmet";

import config from "./config/environment.js";
import corsMiddleware from "./config/cors.js";

import apiRoutes from "./routes/index.js";

import requestLogger from "./middleware/requestLogger.js";
import notFound from "./middleware/notFound.js";
import errorHandler from "./middleware/errorHandler.js";
import { apiLimiter } from "./middleware/rateLimiter.js";

const app = express();

// Trust proxy only when deployed behind a trusted reverse proxy.
// Configure the value through TRUST_PROXY in production.
if (process.env.TRUST_PROXY === "true") {
  app.set("trust proxy", 1);
}

// Disable framework fingerprinting.
app.disable("x-powered-by");

// Security headers.
app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: "cross-origin",
    },
  })
);

// Request logging.
app.use(requestLogger);

// CORS.
app.use(corsMiddleware);

// Stripe webhook routes must be registered with express.raw()
// before express.json() if you add them in the future.

// Parse JSON request bodies.
app.use(
  express.json({
    limit: "1mb",
    strict: true,
  })
);

// Parse URL-encoded request bodies.
app.use(
  express.urlencoded({
    extended: false,
    limit: "1mb",
  })
);

// Health check outside API rate limiting.
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "TenantOS API is running.",
    data: {
      application: "TenantOS",
      environment: config.NODE_ENV,
      timestamp: new Date().toISOString(),
      uptime: Math.floor(process.uptime()),
    },
  });
});

// API rate limiting.
app.use("/api", apiLimiter);

// Versioned API routes.
app.use("/api/v1", apiRoutes);

// Handle unknown routes.
app.use(notFound);

// Centralized error handling.
app.use(errorHandler);

export default app;
