import jwt from "jsonwebtoken";
import config from "../config/environment.js";
import {
  getTenantByDomain,
  getTenantBySlug,
} from "../master/services/tenantRegistry.service.js";

/**
 * Extracts a Bearer token from the Authorization header.
 */
const getBearerToken = (req) => {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith("Bearer ")) {
    return null;
  }

  return authorization.slice(7).trim();
};

/**
 * Resolves the tenant from the hostname or verified JWT.
 *
 * Hostname and JWT tenant must match when both are provided.
 * The JWT tenant claim is not trusted until its signature is verified.
 */
const tenantResolver = async (req, res, next) => {
  try {
    const hostname = req.hostname?.toLowerCase();
    const token = getBearerToken(req);

    let hostTenant = null;
    let tokenTenant = null;
    let verifiedPayload = null;

    // Resolve registered hostname or custom domain.
    if (hostname && hostname !== "localhost") {
      hostTenant = await getTenantByDomain(hostname);
    }

    // Verify token before using its tenant claim.
    if (token) {
      verifiedPayload = jwt.verify(token, config.JWT_SECRET);

      if (
        !verifiedPayload.tenantSlug ||
        typeof verifiedPayload.tenantSlug !== "string"
      ) {
        return res.status(401).json({
          success: false,
          message: "Token does not contain a valid tenant.",
        });
      }

      tokenTenant = await getTenantBySlug(verifiedPayload.tenantSlug);

      if (!tokenTenant) {
        return res.status(403).json({
          success: false,
          message: "Tenant is unavailable or inactive.",
        });
      }
    }

    // Reject conflicting host and token tenant identities.
    if (
      hostTenant &&
      tokenTenant &&
      hostTenant._id.toString() !== tokenTenant._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "Tenant context does not match the authenticated token.",
      });
    }

    req.tenant = hostTenant || tokenTenant || null;
    req.verifiedTokenPayload = verifiedPayload;

    next();
  } catch (error) {
    if (error.name === "TokenExpiredError" || error.name === "JsonWebTokenError") {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired authentication token.",
      });
    }

    next(error);
  }
};

export default tenantResolver;