import cron from "node-cron";
import Tenant from "../master/models/Tenant.js";
import { getTenantModel } from "../tenant/services/tenantModel.service.js";

const CRON_SCHEDULE = "0 4 * * *";

const AUDIT_LOG_RETENTION_DAYS =
  Number(process.env.AUDIT_LOG_RETENTION_DAYS) || 365;

const EXPIRED_INVITATION_RETENTION_DAYS =
  Number(process.env.EXPIRED_INVITATION_RETENTION_DAYS) || 90;

let scheduledTask = null;
let isRunning = false;

const getDateBeforeDays = (days) => {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - days);
  return date;
};

export const cleanupTenantData = async (tenantSlug) => {
  const Invitation = await getTenantModel(
    tenantSlug,
    "Invitation"
  );

  const AuditLog = await getTenantModel(
    tenantSlug,
    "AuditLog"
  );

  const now = new Date();

  // 1. Mark expired pending invitations.
  const expiredInvitations = await Invitation.updateMany(
    {
      status: "PENDING",
      expiresAt: { $lte: now },
    },
    {
      $set: {
        status: "EXPIRED",
      },
    }
  );

  // 2. Delete old expired invitations.
  const invitationCutoff = getDateBeforeDays(
    EXPIRED_INVITATION_RETENTION_DAYS
  );

  const deletedInvitations = await Invitation.deleteMany({
    status: "EXPIRED",
    expiresAt: { $lte: invitationCutoff },
  });

  // 3. Remove audit logs older than the retention period.
  const auditCutoff = getDateBeforeDays(
    AUDIT_LOG_RETENTION_DAYS
  );

  const deletedAuditLogs = await AuditLog.deleteMany({
    createdAt: { $lt: auditCutoff },
  });

  return {
    tenantSlug,
    expiredInvitations: expiredInvitations.modifiedCount || 0,
    deletedInvitations: deletedInvitations.deletedCount || 0,
    deletedAuditLogs: deletedAuditLogs.deletedCount || 0,
  };
};

export const runCleanupJob = async () => {
  if (isRunning) {
    return { skipped: true, reason: "Job is already running." };
  }

  isRunning = true;

  const result = {
    tenantsProcessed: 0,
    expiredInvitations: 0,
    deletedInvitations: 0,
    deletedAuditLogs: 0,
    failed: 0,
  };

  try {
    const tenants = await Tenant.find({
      status: { $in: ["ACTIVE", "SUSPENDED"] },
    })
      .select("slug")
      .lean();

    for (const tenant of tenants) {
      try {
        const cleanup = await cleanupTenantData(tenant.slug);

        result.tenantsProcessed += 1;
        result.expiredInvitations += cleanup.expiredInvitations;
        result.deletedInvitations += cleanup.deletedInvitations;
        result.deletedAuditLogs += cleanup.deletedAuditLogs;
      } catch (error) {
        result.failed += 1;

        console.error(
          `[Cleanup Job] Failed for tenant ${tenant.slug}:`,
          error.message
        );
      }
    }

    console.info("[Cleanup Job] Completed:", result);

    return result;
  } finally {
    isRunning = false;
  }
};

export const startCleanupJob = () => {
  if (scheduledTask) {
    return scheduledTask;
  }

  scheduledTask = cron.schedule(
    CRON_SCHEDULE,
    async () => {
      try {
        await runCleanupJob();
      } catch (error) {
        console.error("[Cleanup Job] Execution failed:", error);
      }
    },
    { timezone: "UTC" }
  );

  console.info("[Cleanup Job] Scheduled daily at 04:00 UTC.");

  return scheduledTask;
};

export const stopCleanupJob = () => {
  scheduledTask?.stop();
  scheduledTask = null;
};

export default {
  cleanupTenantData,
  run: runCleanupJob,
  start: startCleanupJob,
  stop: stopCleanupJob,
};