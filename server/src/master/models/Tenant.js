import mongoose from "mongoose";

const tenantSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      index: true,
    },

    databaseName: {
      type: String,
      required: true,
      unique: true,
      immutable: true,
    },

    ownerEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    status: {
      type: String,
      enum: ["PROVISIONING", "ACTIVE", "SUSPENDED", "CANCELLED"],
      default: "PROVISIONING",
      index: true,
    },

    plan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Plan",
      default: null,
    },

    settings: {
      timezone: { type: String, default: "Asia/Kolkata" },
      currency: { type: String, default: "INR" },
      locale: { type: String, default: "en" },
    },

    branding: {
      logoUrl: { type: String, default: "" },
      primaryColor: { type: String, default: "#1D4ED8" },
      secondaryColor: { type: String, default: "#0F172A" },
      companyName: { type: String, default: "" },
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PlatformUser",
      default: null,
    },

    activatedAt: { type: Date, default: null },
    suspendedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

tenantSchema.index({ status: 1, createdAt: -1 });

const Tenant =
  mongoose.models.Tenant || mongoose.model("Tenant", tenantSchema);

export default Tenant;