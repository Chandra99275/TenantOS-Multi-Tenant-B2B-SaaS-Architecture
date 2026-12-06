import Stripe from "stripe";
import config from "./environment.js";

let stripe = null;

if (config.STRIPE_SECRET_KEY) {
  stripe = new Stripe(config.STRIPE_SECRET_KEY);

  console.log("Stripe initialized successfully");
} else {
  console.warn("Stripe is not configured. Billing features are disabled.");
}

export const getStripe = () => {
  if (!stripe) {
    throw new Error(
      "Stripe is not configured. Add STRIPE_SECRET_KEY to your environment."
    );
  }

  return stripe;
};

export const isStripeConfigured = () => Boolean(stripe);

export const verifyStripeWebhook = (payload, signature) => {
  if (!stripe) {
    throw new Error("Stripe is not configured.");
  }

  if (!config.STRIPE_WEBHOOK_SECRET) {
    throw new Error("STRIPE_WEBHOOK_SECRET is not configured.");
  }

  return stripe.webhooks.constructEvent(
    payload,
    signature,
    config.STRIPE_WEBHOOK_SECRET
  );
};

export default stripe;