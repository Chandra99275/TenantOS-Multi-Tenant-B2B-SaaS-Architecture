import Tenant from "../models/Tenant.js";
import Domain from "../models/Domain.js";
import Plan from "../models/Plan.js";

/**
 * Converts organization name into a URL-friendly slug.
 */
const generateSlug = (name) => {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 50);
};

/**
 * Normalizes a hostname before storing or searching.
 */
const normalizeHostname = (hostname) => {
  if (typeof hostname !== "string") {
    throw new Error("A valid hostname is required");
  }

  const normalized = hostname
    .trim()
    .toLowerCase()
    .replace(/\.$/, "");

  if (
    normalized.length > 253 ||
    !/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)*[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(
      normalized
    )
  ) {
    throw new Error("Invalid hostname");
  }

  return normalized;
};

/**
 * Creates a unique tenant slug.
 */
const createUniqueSlug = async (name) => {
  const baseSlug = generateSlug(name);

  if (!baseSlug) {
    throw new Error("Organization name cannot produce a valid slug");
  }

  let slug = baseSlug;
  let counter = 1;

  while (await Tenant.exists({ slug })) {
    slug = `${baseSlug}-${counter}`;
    counter += 1;
  }

  return slug;
};

/**
 * Registers a new tenant in the master database.
 *
 * This creates the registry records only.
 * Provisioning the actual tenant database is a separate operation.
 */
export const registerTenant = async ({
  name,
  ownerEmail,
  planId = null,
  createdBy = null,
}) => {
  if (!name || typeof name !== "string" || !name.trim()) {
    throw new Error("Organization name is required");
  }

  if (!ownerEmail || typeof ownerEmail !== "string") {
    throw new Error("Owner email is required");
  }

  const normalizedEmail = ownerEmail.trim().toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw new Error("A valid owner email is required");
  }

  if (planId) {
    const plan = await Plan.findOne({
      _id: planId,
      isActive: true,
    });

    if (!plan) {
      throw new Error("Selected plan does not exist or is inactive");
    }
  }

  const slug = await createUniqueSlug(name);

  const tenant = await Tenant.create({
    name: name.trim(),
    slug,
    databaseName: `tenant_${slug.replace(/-/g, "_")}`,
    ownerEmail: normalizedEmail,
    plan: planId,
    createdBy,
    status: "PROVISIONING",
    branding: {
      companyName: name.trim(),
    },
  });

  return tenant;
};

/**
 * Finds an active tenant by its registered slug.
 */
export const getTenantBySlug = async (slug) => {
  if (!slug || typeof slug !== "string") {
    return null;
  }

  return Tenant.findOne({
    slug: slug.trim().toLowerCase(),
    status: "ACTIVE",
  }).populate("plan");
};

/**
 * Finds a tenant using a verified, active hostname.
 */
export const getTenantByDomain = async (hostname) => {
  const normalizedHostname = normalizeHostname(hostname);

  const domain = await Domain.findOne({
    hostname: normalizedHostname,
    isVerified: true,
    status: "ACTIVE",
  }).populate("tenant");

  if (!domain || !domain.tenant) {
    return null;
  }

  if (domain.tenant.status !== "ACTIVE") {
    return null;
  }

  return domain.tenant;
};

/**
 * Registers a domain for an existing tenant.
 * Custom domains require verification before activation.
 */
export const registerTenantDomain = async ({
  tenantId,
  hostname,
  type = "CUSTOM",
  verificationToken,
}) => {
  const tenant = await Tenant.findById(tenantId);

  if (!tenant) {
    throw new Error("Tenant not found");
  }

  const normalizedHostname = normalizeHostname(hostname);

  if (!["CUSTOM", "SUBDOMAIN"].includes(type)) {
    throw new Error("Invalid domain type");
  }

  if (!verificationToken || typeof verificationToken !== "string") {
    throw new Error("A verification token is required");
  }

  const existingDomain = await Domain.findOne({
    hostname: normalizedHostname,
  });

  if (existingDomain) {
    throw new Error("This domain is already registered");
  }

  return Domain.create({
    tenant: tenant._id,
    hostname: normalizedHostname,
    type,
    verificationToken,
    isVerified: false,
    isPrimary: false,
    status: "PENDING",
  });
};

/**
 * Activates a domain after ownership verification.
 */
export const verifyTenantDomain = async ({
  hostname,
  verificationToken,
}) => {
  const normalizedHostname = normalizeHostname(hostname);

  const domain = await Domain.findOne({
    hostname: normalizedHostname,
  }).select("+verificationToken");

  if (!domain) {
    throw new Error("Domain registration not found");
  }

  if (domain.isVerified) {
    return domain;
  }

  if (domain.verificationToken !== verificationToken) {
    throw new Error("Invalid domain verification token");
  }

  domain.isVerified = true;
  domain.verifiedAt = new Date();
  domain.status = "ACTIVE";
  domain.verificationToken = null;

  await domain.save();

  return domain;
};

/**
 * Changes tenant status.
 */
export const updateTenantStatus = async (tenantId, status) => {
  const allowedStatuses = [
    "PROVISIONING",
    "ACTIVE",
    "SUSPENDED",
    "CANCELLED",
  ];

  if (!allowedStatuses.includes(status)) {
    throw new Error("Invalid tenant status");
  }

  const updates = { status };

  if (status === "ACTIVE") {
    updates.activatedAt = new Date();
    updates.suspendedAt = null;
  }

  if (status === "SUSPENDED") {
    updates.suspendedAt = new Date();
  }

  const tenant = await Tenant.findByIdAndUpdate(
    tenantId,
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!tenant) {
    throw new Error("Tenant not found");
  }

  return tenant;
};

/**
 * Lists tenants with pagination.
 */
export const listTenants = async ({
  page = 1,
  limit = 20,
  status,
} = {}) => {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 20));

  const filter = {};

  if (status) {
    filter.status = status;
  }

  const [tenants, total] = await Promise.all([
    Tenant.find(filter)
      .populate("plan", "name slug price")
      .sort({ createdAt: -1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit),

    Tenant.countDocuments(filter),
  ]);

  return {
    tenants,
    pagination: {
      total,
      page: safePage,
      limit: safeLimit,
      totalPages: Math.ceil(total / safeLimit),
    },
  };
};