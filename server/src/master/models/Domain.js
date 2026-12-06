import mongoose from "mongoose";

const domainSchema = new mongoose.Schema(
  {
    tenant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
      index: true,
    },

    hostname: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    type: {
      type: String,
      enum: ["SUBDOMAIN", "CUSTOM"],
      required: true,
    },

    isPrimary: {
      type: Boolean,
      default: false,
    },

    isVerified: {
      type: Boolean,
      default: false,
    },

    verificationToken: {
      type: String,
      select: false,
      default: null,
    },

    verifiedAt: {
      type: Date,
      default: null,
    },

    status: {
      type: String,
      enum: ["PENDING", "ACTIVE", "DISABLED"],
      default: "PENDING",
      index: true,
    },
  },
  { timestamps: true }
);

domainSchema.index({ tenant: 1, isPrimary: 1 });

const Domain =
  mongoose.models.Domain || mongoose.model("Domain", domainSchema);

export default Domain;