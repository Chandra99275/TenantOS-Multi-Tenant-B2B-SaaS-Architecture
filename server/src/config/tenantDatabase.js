import mongoose from "mongoose";
import config from "./environment.js";

const tenantConnections = new Map();

const MAX_CONNECTIONS = config.TENANT_DB_MAX_CONNECTIONS;

/**
 * Generates a database name from a trusted tenant slug.
 * Always retrieve the slug from the master tenant registry.
 */
const getTenantDatabaseName = (tenantSlug) => {
  if (
    typeof tenantSlug !== "string" ||
    !/^[a-zA-Z0-9_-]{1,50}$/.test(tenantSlug)
  ) {
    throw new Error("Invalid tenant identifier");
  }

  return `tenant_${tenantSlug.toLowerCase()}`;
};

/**
 * Builds a MongoDB URI for the tenant database.
 */
const getTenantMongoUri = (databaseName) => {
  const uri = new URL(config.MONGO_URI);

  uri.pathname = `/${databaseName}`;

  return uri.toString();
};

/**
 * Removes the least recently used connection.
 */
const evictOldestConnection = async () => {
  if (tenantConnections.size < MAX_CONNECTIONS) return;

  let oldestKey = null;
  let oldestTime = Infinity;

  for (const [key, value] of tenantConnections.entries()) {
    if (value.lastUsed < oldestTime) {
      oldestTime = value.lastUsed;
      oldestKey = key;
    }
  }

  if (!oldestKey) return;

  const entry = tenantConnections.get(oldestKey);
  tenantConnections.delete(oldestKey);

  try {
    const connection = await entry.promise;
    await connection.close();
    console.log(`Tenant database connection closed: ${oldestKey}`);
  } catch (error) {
    console.error("Tenant connection cleanup failed:", error.message);
  }
};

/**
 * Gets or creates a tenant-specific MongoDB connection.
 *
 * IMPORTANT:
 * Call this only after tenant identity and membership
 * have been validated against the master database.
 */
export const getTenantConnection = async (tenantSlug) => {
  const databaseName = getTenantDatabaseName(tenantSlug);

  const existing = tenantConnections.get(databaseName);

  if (existing) {
    existing.lastUsed = Date.now();
    return existing.promise;
  }

  await evictOldestConnection();

  const connection = mongoose.createConnection(
    getTenantMongoUri(databaseName),
    {
      maxPoolSize: 10,
      minPoolSize: 1,
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    }
  );

  const connectionPromise = connection.asPromise();

  tenantConnections.set(databaseName, {
    promise: connectionPromise,
    lastUsed: Date.now(),
  });

  try {
    await connectionPromise;

    console.log(`Tenant database connected: ${databaseName}`);

    return connection;
  } catch (error) {
    tenantConnections.delete(databaseName);

    console.error(
      `Tenant database connection failed (${databaseName}):`,
      error.message
    );

    throw error;
  }
};

/**
 * Closes all tenant database connections.
 */
export const closeAllTenantConnections = async () => {
  const entries = [...tenantConnections.values()];

  tenantConnections.clear();

  await Promise.allSettled(
    entries.map(async ({ promise }) => {
      const connection = await promise;
      await connection.close();
    })
  );

  console.log("All tenant database connections closed");
};

export const getTenantConnectionCount = () => {
  return tenantConnections.size;
};