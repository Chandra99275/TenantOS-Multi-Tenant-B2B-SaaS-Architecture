import jwt from "jsonwebtoken";
import config from "../config/environment.js";
import { getTenantModel } from "../tenant/services/tenantModel.service.js";

const authenticate = async (req, res, next) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication token is required.",
      });
    }

    const token = authorization.slice(7).trim();

    const payload =
      req.verifiedTokenPayload || jwt.verify(token, config.JWT_SECRET);

    if (!req.tenant) {
      return res.status(400).json({
        success: false,
        message: "Tenant context is missing.",
      });
    }

    if (!payload.sub || !payload.tenantSlug) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token payload.",
      });
    }

    if (payload.tenantSlug !== req.tenant.slug) {
      return res.status(403).json({
        success: false,
        message: "Cross-tenant access is not allowed.",
      });
    }

    const User = await getTenantModel(req.tenant.slug, "User");

    const user = await User.findOne({
      _id: payload.sub,
      status: "ACTIVE",
    })
      .select("+passwordHash")
      .populate({
        path: "roles",
        match: { isActive: true },
        populate: {
          path: "permissions",
          model: "Permission",
        },
      });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found or account is inactive.",
      });
    }

    req.user = user;
    req.auth = {
      userId: user._id.toString(),
      tenantSlug: req.tenant.slug,
      tokenPayload: payload,
    };

    next();
  } catch (error) {
    if (
      error.name === "TokenExpiredError" ||
      error.name === "JsonWebTokenError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired authentication token.",
      });
    }

    next(error);
  }
};

export default authenticate;