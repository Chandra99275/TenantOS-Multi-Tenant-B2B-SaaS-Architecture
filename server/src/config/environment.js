import "dotenv/config";

const requiredVariables = ["MONGO_URI", "JWT_SECRET"];

for (const variable of requiredVariables) {
  if (!process.env[variable]) {
    throw new Error(`Missing required environment variable: ${variable}`);
  }
}

if (process.env.JWT_SECRET.length < 32) {
  throw new Error("JWT_SECRET must contain at least 32 characters.");
}

const config = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: Number(process.env.PORT) || 5000,

  MONGO_URI: process.env.MONGO_URI,

  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "8h",

  CLIENT_URL: process.env.CLIENT_URL || "http://localhost:5173",
  CORS_ORIGINS: process.env.CORS_ORIGINS || "",

  BASE_DOMAIN: process.env.BASE_DOMAIN || "tenantos.local",

  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY || "",
  STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET || "",

  TENANT_DB_MAX_CONNECTIONS:
    Number(process.env.TENANT_DB_MAX_CONNECTIONS) || 50,
};

if (!Number.isInteger(config.PORT) || config.PORT < 1 || config.PORT > 65535) {
  throw new Error("PORT must be a valid port number.");
}

export default Object.freeze(config);