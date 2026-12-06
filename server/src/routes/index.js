import express from "express";

// Authentication routes
import authRoutes from "../modules/auth/auth.routes.js";

const router = express.Router();

/**
 * API health check
 */
router.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "TenantOS API is running.",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || "development",
  });
});

/**
 * API Modules
 */
router.use("/auth", authRoutes);

// Add additional modules here as you build them.
// router.use("/tenants", tenantRoutes);
// router.use("/organizations", organizationRoutes);
// router.use("/users", userRoutes);
// router.use("/roles", roleRoutes);
// router.use("/permissions", permissionRoutes);
// router.use("/invitations", invitationRoutes);
// router.use("/branding", brandingRoutes);
// router.use("/domains", domainRoutes);
// router.use("/billing", billingRoutes);
// router.use("/subscriptions", subscriptionRoutes);
// router.use("/usage", usageRoutes);
// router.use("/audit", auditRoutes);
// router.use("/feature-flags", featureFlagRoutes);
// router.use("/platform", platformRoutes);

export default router;