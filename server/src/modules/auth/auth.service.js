import crypto from "crypto";
import jwt from "jsonwebtoken";

import config from "../../config/environment.js";

import {
  getTenantBySlug,
} from "../../master/services/tenantRegistry.service.js";

import {
  getTenantModel,
} from "../../tenant/services/tenantModel.service.js";

const MAX_LOGIN_ATTEMPTS = 5;
const ACCOUNT_LOCK_DURATION = 15 * 60 * 1000;

/**
 * Normalize email addresses.
 */
const normalizeEmail = (email) => {
  return email.trim().toLowerCase();
};

/**
 * Hash invitation tokens before database lookup.
 */
const hashToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

/**
 * Generate a JWT for a tenant user.
 */
const generateAccessToken = (user, tenant) => {
  return jwt.sign(
    {
      sub: user._id.toString(),
      tenantSlug: tenant.slug,
      tokenType: "access",
    },
    config.JWT_SECRET,
    {
      expiresIn: config.JWT_EXPIRES_IN,
      issuer: "tenantos-api",
      audience: "tenantos-client",
    }
  );
};

/**
 * Remove sensitive user fields from API responses.
 */
const sanitizeUser = (user) => {
  const data = user.toObject ? user.toObject() : { ...user };

  delete data.passwordHash;
  delete data.emailVerificationTokenHash;
  delete data.failedLoginAttempts;
  delete data.lockedUntil;
  delete data.__v;

  return data;
};

/**
 * Register a user using a valid tenant invitation.
 */
export const registerUser = async ({
  name,
  email,
  password,
  tenantSlug,
  invitationToken,
}) => {
  const normalizedEmail = normalizeEmail(email);

  const tenant = await getTenantBySlug(tenantSlug);

  if (!tenant) {
    throw Object.assign(new Error("Tenant not found or inactive."), {
      statusCode: 404,
    });
  }

  const [User, Invitation] = await Promise.all([
    getTenantModel(tenant.slug, "User"),
    getTenantModel(tenant.slug, "Invitation"),
  ]);

  const invitation = await Invitation.findOne({
    email: normalizedEmail,
    tokenHash: hashToken(invitationToken),
    status: "PENDING",
    expiresAt: { $gt: new Date() },
  }).select("+tokenHash");

  if (!invitation) {
    throw Object.assign(
      new Error("Invalid, expired, or revoked invitation."),
      { statusCode: 400 }
    );
  }

  const existingUser = await User.findOne({
    email: normalizedEmail,
  });

  if (existingUser) {
    throw Object.assign(
      new Error("An account with this email already exists."),
      { statusCode: 409 }
    );
  }

  const passwordHash = await User.hashPassword(password);

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    roles: invitation.roles,
    status: "ACTIVE",
    emailVerified: true,
  });

  invitation.status = "ACCEPTED";
  invitation.acceptedAt = new Date();
  invitation.acceptedBy = user._id;

  await invitation.save();

  const accessToken = generateAccessToken(user, tenant);

  return {
    user: sanitizeUser(user),
    tenant: {
      id: tenant._id,
      name: tenant.name,
      slug: tenant.slug,
    },
    accessToken,
    tokenType: "Bearer",
  };
};

/**
 * Authenticate a tenant user.
 */
export const loginUser = async ({
  email,
  password,
  tenantSlug,
}) => {
  const normalizedEmail = normalizeEmail(email);

  const tenant = await getTenantBySlug(tenantSlug);

  if (!tenant) {
    throw Object.assign(
      new Error("Invalid tenant or tenant is inactive."),
      { statusCode: 401 }
    );
  }

  const User = await getTenantModel(tenant.slug, "User");

  const user = await User.findOne({
    email: normalizedEmail,
  }).select("+passwordHash");

  if (!user || user.status !== "ACTIVE") {
    throw Object.assign(new Error("Invalid email or password."), {
      statusCode: 401,
    });
  }

  if (user.lockedUntil && user.lockedUntil > new Date()) {
    throw Object.assign(
      new Error("Account temporarily locked. Try again later."),
      { statusCode: 423 }
    );
  }

  // Clear an expired lock and reset the attempt counter.
  if (user.lockedUntil && user.lockedUntil <= new Date()) {
    user.lockedUntil = null;
    user.failedLoginAttempts = 0;
  }

  const passwordMatches = await user.comparePassword(password);

  if (!passwordMatches) {
    user.failedLoginAttempts += 1;

    if (user.failedLoginAttempts >= MAX_LOGIN_ATTEMPTS) {
      user.lockedUntil = new Date(
        Date.now() + ACCOUNT_LOCK_DURATION
      );
    }

    await user.save();

    throw Object.assign(new Error("Invalid email or password."), {
      statusCode: 401,
    });
  }

  user.failedLoginAttempts = 0;
  user.lockedUntil = null;
  user.lastLoginAt = new Date();

  await user.save();

  const accessToken = generateAccessToken(user, tenant);

  return {
    user: sanitizeUser(user),
    tenant: {
      id: tenant._id,
      name: tenant.name,
      slug: tenant.slug,
    },
    accessToken,
    tokenType: "Bearer",
    expiresIn: config.JWT_EXPIRES_IN,
  };
};

/**
 * Get authenticated user details.
 */
export const getCurrentUser = async (userId, tenantSlug) => {
  const tenant = await getTenantBySlug(tenantSlug);

  if (!tenant) {
    throw Object.assign(new Error("Tenant not found or inactive."), {
      statusCode: 404,
    });
  }

  const User = await getTenantModel(tenant.slug, "User");

  const user = await User.findOne({
    _id: userId,
    status: "ACTIVE",
  }).populate({
    path: "roles",
    match: { isActive: true },
    populate: {
      path: "permissions",
      model: "Permission",
    },
  });

  if (!user) {
    throw Object.assign(new Error("User not found."), {
      statusCode: 404,
    });
  }

  return {
    user: sanitizeUser(user),
    tenant: {
      id: tenant._id,
      name: tenant.name,
      slug: tenant.slug,
      branding: tenant.branding,
    },
  };
};

/**
 * Change the authenticated user's password.
 */
export const changeUserPassword = async ({
  userId,
  tenantSlug,
  currentPassword,
  newPassword,
}) => {
  if (currentPassword === newPassword) {
    throw Object.assign(
      new Error("New password must be different from the current password."),
      { statusCode: 400 }
    );
  }

  const User = await getTenantModel(tenantSlug, "User");

  const user = await User.findOne({
    _id: userId,
    status: "ACTIVE",
  }).select("+passwordHash");

  if (!user) {
    throw Object.assign(new Error("User not found."), {
      statusCode: 404,
    });
  }

  const passwordMatches = await user.comparePassword(currentPassword);

  if (!passwordMatches) {
    throw Object.assign(new Error("Current password is incorrect."), {
      statusCode: 401,
    });
  }

  user.passwordHash = await User.hashPassword(newPassword);
  user.passwordChangedAt = new Date();

  await user.save();

  return {
    message: "Password changed successfully.",
  };
};