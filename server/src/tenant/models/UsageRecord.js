import mongoose from "mongoose";

const usageRecordSchema = new mongoose.Schema(
  {
    metric: {
      type: String,
      required: true,
      enum: [
        "API_REQUEST",
        "ACTIVE_USER",
        "STORAGE_GB",
        "PROJECT",
        "CUSTOM",
      ],
      index: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 0,
    },

    unit: {
      type: String,
      default: "count",
    },

    source: {
      type: String,
      default: "application",
    },

    idempotencyKey: {
      type: String,
      default: null,
    },

    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    recordedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },

    billingPeriod: {
      type: String,
      required: true,
      match: /^\d{4}-(0[1-9]|1[0-2])$/,
      index: true,
    },
  },
  { timestamps: true }
);

usageRecordSchema.index(
  { idempotencyKey: 1 },
  {
    unique: true,
    partialFilterExpression: {
      idempotencyKey: { $type: "string" },
    },
  }
);

usageRecordSchema.index({ metric: 1, billingPeriod: 1 });

const UsageRecord =
  mongoose.models.UsageRecord ||
  mongoose.model("UsageRecord", usageRecordSchema);

export default UsageRecord;