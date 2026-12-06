import cron from "node-cron";
import Tenant from "../master/models/Tenant.js";
import { getTenantModel } from "../tenant/services/tenantModel.service.js";

const CRON_SCHEDULE = "0 3 * * *";

const AGGREGATION_SOURCE = "AGGREGATION";

let scheduledTask = null;
let isRunning = false;

const getBillingPeriod = (date) => {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");

  return `${year}-${month}`;
};

const getMonthStart = (date) =>
  new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1)
  );

const getNextMonthStart = (date) =>
  new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1)
  );

const getUnit = (metric) => {
  const units = {
    API_REQUEST: "requests",
    ACTIVE_USER: "users",
    STORAGE_GB: "GB",
    PROJECT: "projects",
    CUSTOM: "units",
  };

  return units[metric] || "units";
};

export const aggregateTenantUsage = async (tenantSlug, periodDate = new Date()) => {
  const UsageRecord = await getTenantModel(
    tenantSlug,
    "UsageRecord"
  );

  const billingPeriod = getBillingPeriod(periodDate);
  const startDate = getMonthStart(periodDate);
  const endDate = getNextMonthStart(periodDate);

  const aggregatedUsage = await UsageRecord.aggregate([
    {
      $match: {
        recordedAt: {
          $gte: startDate,
          $lt: endDate,
        },
        source: { $ne: AGGREGATION_SOURCE },
      },
    },
    {
      $group: {
        _id: "$metric",
        totalQuantity: { $sum: "$quantity" },
        recordCount: { $sum: 1 },
      },
    },
  ]);

  let updated = 0;

  for (const item of aggregatedUsage) {
    const metric = item._id;

    if (!metric) continue;

    const idempotencyKey =
      `usage:${billingPeriod}:${metric}`;

    await UsageRecord.updateOne(
      { idempotencyKey },
      {
        $set: {
          metric,
          quantity: item.totalQuantity,
          unit: getUnit(metric),
          source: AGGREGATION_SOURCE,
          billingPeriod,
          recordedAt: new Date(),
          metadata: {
            aggregated: true,
            recordCount: item.recordCount,
            periodStart: startDate,
            periodEnd: endDate,
          },
        },
      },
      { upsert: true }
    );

    updated += 1;
  }

  return {
    tenantSlug,
    billingPeriod,
    metricsAggregated: updated,
  };
};

export const runUsageAggregationJob = async () => {
  if (isRunning) {
    return { skipped: true, reason: "Job is already running." };
  }

  isRunning = true;

  const result = {
    tenantsProcessed: 0,
    metricsAggregated: 0,
    failed: 0,
  };

  try {
    const tenants = await Tenant.find({
      status: "ACTIVE",
    })
      .select("slug")
      .lean();

    for (const tenant of tenants) {
      try {
        const aggregation = await aggregateTenantUsage(tenant.slug);

        result.tenantsProcessed += 1;
        result.metricsAggregated += aggregation.metricsAggregated;
      } catch (error) {
        result.failed += 1;

        console.error(
          `[Usage Job] Failed for tenant ${tenant.slug}:`,
          error.message
        );
      }
    }

    console.info("[Usage Job] Completed:", result);

    return result;
  } finally {
    isRunning = false;
  }
};

export const startUsageAggregationJob = () => {
  if (scheduledTask) {
    return scheduledTask;
  }

  scheduledTask = cron.schedule(
    CRON_SCHEDULE,
    async () => {
      try {
        await runUsageAggregationJob();
      } catch (error) {
        console.error("[Usage Job] Execution failed:", error);
      }
    },
    { timezone: "UTC" }
  );

  console.info("[Usage Job] Scheduled daily at 03:00 UTC.");

  return scheduledTask;
};

export const stopUsageAggregationJob = () => {
  scheduledTask?.stop();
  scheduledTask = null;
};

export default {
  aggregateTenantUsage,
  run: runUsageAggregationJob,
  start: startUsageAggregationJob,
  stop: stopUsageAggregationJob,
};