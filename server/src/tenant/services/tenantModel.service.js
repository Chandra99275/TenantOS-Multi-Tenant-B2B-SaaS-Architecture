import { getTenantConnection } from "../../config/tenantDatabase.js";

const modelDefinitions = {
  User: () => import("../models/User.js"),
  Role: () => import("../models/Role.js"),
  Permission: () => import("../models/Permission.js"),
  Invitation: () => import("../models/Invitation.js"),
  AuditLog: () => import("../models/AuditLog.js"),
  UsageRecord: () => import("../models/UsageRecord.js"),
};

/**
 * Gets a tenant-specific Mongoose model.
 *
 * Each tenant receives its own model instance and database connection.
 */
export const getTenantModel = async (tenantSlug, modelName) => {
  const loader = modelDefinitions[modelName];

  if (!loader) {
    throw new Error(`Unsupported tenant model: ${modelName}`);
  }

  const connection = await getTenantConnection(tenantSlug);

  if (connection.models[modelName]) {
    return connection.models[modelName];
  }

  const modelModule = await loader();
  const schema = modelModule.default.schema;

  return connection.model(modelName, schema);
};

/**
 * Returns all tenant models.
 */
export const getTenantModels = async (tenantSlug) => {
  const connection = await getTenantConnection(tenantSlug);

  const models = {};

  for (const modelName of Object.keys(modelDefinitions)) {
    models[modelName] = await getTenantModel(tenantSlug, modelName);
  }

  return models;
};

/**
 * Initializes collections and indexes for a new tenant.
 *
 * Call this during trusted tenant provisioning, not on every request.
 */
export const initializeTenantModels = async (tenantSlug) => {
  const models = await getTenantModels(tenantSlug);

  for (const [modelName, Model] of Object.entries(models)) {
    await Model.createCollection().catch((error) => {
      if (error.codeName !== "NamespaceExists") {
        throw error;
      }
    });

    await Model.createIndexes();

    console.log(`Initialized tenant model: ${modelName}`);
  }

  return models;
};