
export const APP_NAME = "TenantOS";

export const API_VERSION = "v1";

export const HTTP_STATUS = Object.freeze({
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
});

export const USER_ROLES = Object.freeze({
  SUPER_ADMIN: "SUPER_ADMIN",
  PLATFORM_ADMIN: "PLATFORM_ADMIN",
  SUPPORT_ADMIN: "SUPPORT_ADMIN",
  TENANT_ADMIN: "TENANT_ADMIN",
  ORGANIZATION_ADMIN: "ORGANIZATION_ADMIN",
  MANAGER: "MANAGER",
  MEMBER: "MEMBER",
});

export const USER_STATUS = Object.freeze({
  ACTIVE: "ACTIVE",
  INVITED: "INVITED",
  SUSPENDED: "SUSPENDED",
  DELETED: "DELETED",
});

export const TENANT_STATUS = Object.freeze({
  PROVISIONING: "PROVISIONING",
  ACTIVE: "ACTIVE",
  SUSPENDED: "SUSPENDED",
  CANCELLED: "CANCELLED",
});

export const SUBSCRIPTION_STATUS = Object.freeze({
  INCOMPLETE: "INCOMPLETE",
  INCOMPLETE_EXPIRED: "INCOMPLETE_EXPIRED",
  TRIALING: "TRIALING",
  ACTIVE: "ACTIVE",
  PAST_DUE: "PAST_DUE",
  CANCELLED: "CANCELLED",
  UNPAID: "UNPAID",
  PAUSED: "PAUSED",
});

export const BILLING_INTERVAL = Object.freeze({
  MONTHLY: "MONTHLY",
  YEARLY: "YEARLY",
});

export const INVITATION_STATUS = Object.freeze({
  PENDING: "PENDING",
  ACCEPTED: "ACCEPTED",
  EXPIRED: "EXPIRED",
  REVOKED: "REVOKED",
});

export const DOMAIN_STATUS = Object.freeze({
  PENDING: "PENDING",
  ACTIVE: "ACTIVE",
  DISABLED: "DISABLED",
});

export const USAGE_METRICS = Object.freeze({
  API_REQUEST: "API_REQUEST",
  ACTIVE_USER: "ACTIVE_USER",
  STORAGE_GB: "STORAGE_GB",
  PROJECT: "PROJECT",
  CUSTOM: "CUSTOM",
});

export const AUDIT_ACTIONS = Object.freeze({
  USER_CREATED: "USER_CREATED",
  USER_UPDATED: "USER_UPDATED",
  USER_DELETED: "USER_DELETED",
  USER_LOGIN: "USER_LOGIN",
  USER_LOGOUT: "USER_LOGOUT",
  PASSWORD_CHANGED: "PASSWORD_CHANGED",
  ROLE_CREATED: "ROLE_CREATED",
  ROLE_UPDATED: "ROLE_UPDATED",
  ROLE_DELETED: "ROLE_DELETED",
  PERMISSION_CHANGED: "PERMISSION_CHANGED",
  TENANT_CREATED: "TENANT_CREATED",
  TENANT_UPDATED: "TENANT_UPDATED",
  TENANT_SUSPENDED: "TENANT_SUSPENDED",
  SUBSCRIPTION_UPDATED: "SUBSCRIPTION_UPDATED",
  DOMAIN_ADDED: "DOMAIN_ADDED",
  DOMAIN_VERIFIED: "DOMAIN_VERIFIED",
});

export const TOKEN_TYPES = Object.freeze({
  ACCESS: "access",
  REFRESH: "refresh",
  INVITATION: "invitation",
  PASSWORD_RESET: "password_reset",
  EMAIL_VERIFICATION: "email_verification",
});

export const DEFAULTS = Object.freeze({
  PAGE: 1,
  LIMIT: 10,
  MAX_LIMIT: 100,
  PASSWORD_MIN_LENGTH: 8,
  PASSWORD_MAX_LENGTH: 128,
  INVITATION_EXPIRY_HOURS: 72,
  PASSWORD_RESET_EXPIRY_MINUTES: 30,
  EMAIL_VERIFICATION_EXPIRY_HOURS: 24,
  ACCESS_TOKEN_EXPIRY: "8h",
  CACHE_TTL_MS: 5 * 60 * 1000,
});

export const CACHE_KEYS = Object.freeze({
  TENANT: (slug) => `tenant:${slug}`,
  USER: (tenantSlug, userId) => `tenant:${tenantSlug}:user:${userId}`,
  ROLES: (tenantSlug) => `tenant:${tenantSlug}:roles`,
  PERMISSIONS: (tenantSlug) => `tenant:${tenantSlug}:permissions`,
  BRANDING: (tenantSlug) => `tenant:${tenantSlug}:branding`,
  PLAN: (planId) => `platform:plan:${planId}`,
  SUBSCRIPTION: (tenantId) => `platform:subscription:${tenantId}`,
});

export const PERMISSIONS = Object.freeze({
  USERS_READ: "users:read",
  USERS_CREATE: "users:create",
  USERS_UPDATE: "users:update",
  USERS_DELETE: "users:delete",

  ROLES_READ: "roles:read",
  ROLES_CREATE: "roles:create",
  ROLES_UPDATE: "roles:update",
  ROLES_DELETE: "roles:delete",

  BILLING_READ: "billing:read",
  BILLING_UPDATE: "billing:update",

  AUDIT_READ: "audit:read",
  SETTINGS_READ: "settings:read",
  SETTINGS_UPDATE: "settings:update",
});

export default {
  APP_NAME,
  API_VERSION,
  HTTP_STATUS,
  USER_ROLES,
  USER_STATUS,
  TENANT_STATUS,
  SUBSCRIPTION_STATUS,
  BILLING_INTERVAL,
  INVITATION_STATUS,
  DOMAIN_STATUS,
  USAGE_METRICS,
  AUDIT_ACTIONS,
  TOKEN_TYPES,
  DEFAULTS,
  CACHE_KEYS,
  PERMISSIONS,
};
