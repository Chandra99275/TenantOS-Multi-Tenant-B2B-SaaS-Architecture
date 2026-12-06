import cron from "node-cron";
import Subscription from "../master/models/Subscription.js";
import Tenant from "../master/models/Tenant.js";
import { getStripe, isStripeConfigured } from "../config/stripe.js";

const CRON_SCHEDULE = "15 2 * * *";

const STRIPE_STATUS_MAP = {
  active: "ACTIVE",
  trialing: "TRIALING",
  past_due: "PAST_DUE",
  canceled: "CANCELED",
  unpaid: "UNPAID",
  incomplete: "INCOMPLETE",
  incomplete_expired: "INCOMPLETE_EXPIRED",
  paused: "PAUSED",
};

let scheduledTask = null;
let isRunning = false;

const toDate = (unixTimestamp) =>
  unixTimestamp ? new Date(unixTimestamp * 1000) : null;

export const runSubscriptionRenewalJob = async () => {
  if (isRunning) {
    return { skipped: true, reason: "Job is already running." };
  }

  if (!isStripeConfigured()) {
    console.warn("[Subscription Job] Stripe is not configured.");
    return { skipped: true, reason: "Stripe is not configured." };
  }

  isRunning = true;

  const stripe = getStripe();

  const result = {
    checked: 0,
    updated: 0,
    failed: 0,
  };

  try {
    const subscriptions = await Subscription.find({
      stripeSubscriptionId: { $exists: true, $ne: null },
      status: { $nin: ["CANCELED", "CANCELLED"] },
    })
      .select("_id tenant stripeSubscriptionId")
      .lean();

    for (const subscription of subscriptions) {
      result.checked += 1;

      try {
        const stripeSubscription = await stripe.subscriptions.retrieve(
          subscription.stripeSubscriptionId
        );

        const mappedStatus = STRIPE_STATUS_MAP[stripeSubscription.status];

        if (!mappedStatus) {
          console.warn(
            `[Subscription Job] Unsupported Stripe status for ${subscription._id}: ${stripeSubscription.status}`
          );
          continue;
        }

        const update = {
          status: mappedStatus,
          currentPeriodStart: toDate(
            stripeSubscription.current_period_start
          ),
          currentPeriodEnd: toDate(
            stripeSubscription.current_period_end
          ),
          cancelAtPeriodEnd: stripeSubscription.cancel_at_period_end,
          canceledAt: toDate(stripeSubscription.canceled_at),
        };

        await Subscription.updateOne(
          { _id: subscription._id },
          { $set: update }
        );

        if (mappedStatus === "CANCELED") {
          await Tenant.updateOne(
            { _id: subscription.tenant, status: "ACTIVE" },
            { $set: { status: "CANCELLED" } }
          );
        }

        result.updated += 1;
      } catch (error) {
        result.failed += 1;

        console.error(
          `[Subscription Job] Failed subscription ${subscription._id}:`,
          error.message
        );
      }
    }

    console.info("[Subscription Job] Completed:", result);

    return result;
  } finally {
    isRunning = false;
  }
};

export const startSubscriptionRenewalJob = () => {
  if (scheduledTask) {
    return scheduledTask;
  }

  scheduledTask = cron.schedule(
    CRON_SCHEDULE,
    async () => {
      try {
        await runSubscriptionRenewalJob();
      } catch (error) {
        console.error("[Subscription Job] Execution failed:", error);
      }
    },
    { timezone: "UTC" }
  );

  console.info(
    `[Subscription Job] Scheduled daily at 02:15 UTC.`
  );

  return scheduledTask;
};

export const stopSubscriptionRenewalJob = () => {
  scheduledTask?.stop();
  scheduledTask = null;
};

export default {
  run: runSubscriptionRenewalJob,
  start: startSubscriptionRenewalJob,
  stop: stopSubscriptionRenewalJob,
};