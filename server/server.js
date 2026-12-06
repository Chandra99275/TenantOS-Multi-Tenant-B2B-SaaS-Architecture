
import app from "./app.js";
import config from "./config/environment.js";

import {
  connectMasterDatabase,
  disconnectMasterDatabase,
} from "./config/database.js";

import { closeAllTenantConnections } from "./config/tenantDatabase.js";

// Background jobs
import { startSubscriptionRenewalJob } from "./jobs/subscriptionRenewal.job.js";
import { startUsageAggregationJob } from "./jobs/usageAggregation.job.js";
import { startCleanupJob } from "./jobs/cleanup.job.js";

let server;
let isShuttingDown = false;
const backgroundJobs = [];

const logger = {
  info: (message, metadata = {}) => {
    console.log(`[INFO] ${message}`, metadata);
  },
  error: (message, error = {}) => {
    console.error(`[ERROR] ${message}`, error);
  },
};

/**
 * Start background jobs.
 */
const startBackgroundJobs = () => {
  if (config.NODE_ENV === "test") {
    logger.info("Background jobs disabled in test environment.");
    return;
  }

  const jobs = [
    {
      name: "Subscription Renewal",
      start: startSubscriptionRenewalJob,
    },
    {
      name: "Usage Aggregation",
      start: startUsageAggregationJob,
    },
    {
      name: "Cleanup",
      start: startCleanupJob,
    },
  ];

  for (const job of jobs) {
    try {
      const task = job.start();

      if (task) {
        backgroundJobs.push(task);
      }

      logger.info(`${job.name} job started.`);
    } catch (error) {
      logger.error(`Failed to start ${job.name} job.`, error);
    }
  }
};

/**
 * Stop all background jobs.
 */
const stopBackgroundJobs = async () => {
  for (const task of backgroundJobs) {
    try {
      if (typeof task.stop === "function") {
        await task.stop();
      }
    } catch (error) {
      logger.error("Failed to stop a background job.", error);
    }
  }

  backgroundJobs.length = 0;
};

/**
 * Graceful shutdown.
 */
const shutdown = async (signal = "UNKNOWN") => {
  if (isShuttingDown) {
    return;
  }

  isShuttingDown = true;

  logger.info(`Received ${signal}. Starting graceful shutdown...`);

  // Force termination if shutdown takes too long.
  const forceShutdownTimer = setTimeout(() => {
    logger.error("Graceful shutdown timed out.");
    process.exit(1);
  }, 15000);

  forceShutdownTimer.unref();

  try {
    // Stop accepting new HTTP requests.
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((error) => {
          if (error) {
            reject(error);
          } else {
            resolve();
          }
        });
      });
    }

    // Stop scheduled jobs.
    await stopBackgroundJobs();

    // Close tenant database connections.
    await closeAllTenantConnections();

    // Close master database connection.
    await disconnectMasterDatabase();

    clearTimeout(forceShutdownTimer);

    logger.info("TenantOS server shutdown completed.");

    process.exit(0);
  } catch (error) {
    clearTimeout(forceShutdownTimer);

    logger.error("Error during graceful shutdown.", error);

    process.exit(1);
  }
};

/**
 * Start application.
 */
const startServer = async () => {
  try {
    logger.info("Starting TenantOS backend...");

    // Connect to master database first.
    await connectMasterDatabase();

    logger.info("Master MongoDB connected.");

    // Start HTTP server.
    server = app.listen(config.PORT, () => {
      logger.info("TenantOS backend is running.", {
        port: config.PORT,
        environment: config.NODE_ENV,
        api: `http://localhost:${config.PORT}/api/v1`,
        health: `http://localhost:${config.PORT}/api/health`,
      });

      // Start background jobs only after DB and server are ready.
      startBackgroundJobs();
    });

    server.on("error", (error) => {
      logger.error("HTTP server error.", error);
      shutdown("SERVER_ERROR");
    });

    return server;
  } catch (error) {
    logger.error("Failed to start TenantOS backend.", error);

    try {
      await stopBackgroundJobs();
      await closeAllTenantConnections();
      await disconnectMasterDatabase();
    } catch (shutdownError) {
      logger.error("Startup cleanup failed.", shutdownError);
    }

    process.exitCode = 1;
    return null;
  }
};

// Handle operating system shutdown signals.
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

// Handle unexpected errors.
process.on("unhandledRejection", (reason) => {
  logger.error("Unhandled promise rejection.", reason);
  shutdown("UNHANDLED_REJECTION");
});

process.on("uncaughtException", (error) => {
  logger.error("Uncaught exception.", error);
  shutdown("UNCAUGHT_EXCEPTION");
});

// Start automatically when this file is executed.
startServer();

export { startServer, shutdown };
