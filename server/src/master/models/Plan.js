import mongoose from "mongoose";

const planSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
      maxlength: 500,
    },

    price: {
      monthly: {
        type: Number,
        required: true,
        min: 0,
      },
      yearly: {
        type: Number,
        required: true,
        min: 0,
      },
    },

    currency: {
      type: String,
      default: "INR",
      uppercase: true,
    },

    limits: {
      users: { type: Number, default: 5, min: 1 },
      storageGB: { type: Number, default: 5, min: 0 },
      projects: { type: Number, default: 10, min: 0 },
      apiRequestsPerMonth: { type: Number, default: 10000, min: 0 },
    },

    features: {
      customRoles: { type: Boolean, default: false },
      customDomains: { type: Boolean, default: false },
      advancedAuditLogs: { type: Boolean, default: false },
      whiteLabeling: { type: Boolean, default: false },
      apiAccess: { type: Boolean, default: false },
      prioritySupport: { type: Boolean, default: false },
    },

    stripePriceIds: {
      monthly: { type: String, default: null },
      yearly: { type: String, default: null },
    },

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },

    isPublic: {
      type: Boolean,
      default: true,
    },

    sortOrder: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

const Plan =
  mongoose.models.Plan || mongoose.model("Plan", planSchema);

export default Plan;