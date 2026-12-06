import express from "express";

import {
  register,
  login,
  me,
  changePassword,
} from "./auth.controller.js";

import {
  registerSchema,
  loginSchema,
  changePasswordSchema,
} from "./auth.validation.js";

import validateRequest from "../../middleware/validateRequest.js";
import tenantResolver from "../../middleware/tenantResolver.js";
import authenticate from "../../middleware/authenticate.js";

import {
  authLimiter,
} from "../../middleware/rateLimiter.js";

const router = express.Router();

// Public authentication routes.
router.post(
  "/register",
  authLimiter,
  validateRequest(registerSchema),
  register
);

router.post(
  "/login",
  authLimiter,
  validateRequest(loginSchema),
  login
);

// Protected authentication routes.
router.get(
  "/me",
  tenantResolver,
  authenticate,
  me
);

router.patch(
  "/change-password",
  tenantResolver,
  authenticate,
  validateRequest(changePasswordSchema),
  changePassword
);

export default router;