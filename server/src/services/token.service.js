import crypto from "crypto";
import jwt from "jsonwebtoken";
import config from "../config/environment.js";

const JWT_ISSUER = "tenantos-api";
const JWT_AUDIENCE = "tenantos-client";

export const generateAccessToken = ({
  userId,
  tenantSlug,
  role = null,
}) => {
  if (!userId || !tenantSlug) {
    throw new Error("User ID and tenant slug are required.");
  }

  return jwt.sign(
    {
      tenantSlug,
      ...(role ? { role } : {}),
      tokenType: "access",
    },
    config.JWT_SECRET,
    {
      subject: userId.toString(),
      expiresIn: config.JWT_EXPIRES_IN,
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    }
  );
};

export const verifyAccessToken = (token) => {
  if (!token || typeof token !== "string") {
    throw new Error("A valid access token is required.");
  }

  const payload = jwt.verify(token, config.JWT_SECRET, {
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
  });

  if (payload.tokenType !== "access") {
    throw new Error("Invalid token type.");
  }

  return payload;
};

export const generateSecureToken = (bytes = 32) => {
  if (!Number.isInteger(bytes) || bytes < 16 || bytes > 128) {
    throw new Error("Token size must be between 16 and 128 bytes.");
  }

  return crypto.randomBytes(bytes).toString("hex");
};

export const hashToken = (token) => {
  if (!token || typeof token !== "string") {
    throw new Error("Token is required.");
  }

  return crypto.createHash("sha256").update(token).digest("hex");
};

export const generateTokenWithHash = (bytes = 32) => {
  const token = generateSecureToken(bytes);

  return {
    token,
    tokenHash: hashToken(token),
  };
};

export const generateTokenExpiry = (minutes = 30) => {
  if (!Number.isFinite(minutes) || minutes <= 0) {
    throw new Error("Token expiry must be a positive number of minutes.");
  }

  return new Date(Date.now() + minutes * 60 * 1000);
};

export default {
  generateAccessToken,
  verifyAccessToken,
  generateSecureToken,
  hashToken,
  generateTokenWithHash,
  generateTokenExpiry,
};