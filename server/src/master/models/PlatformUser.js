import mongoose from "mongoose";

const platformUserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },

    passwordHash: {
      type: String,
      required: true,
      select: false,
    },

    role: {
      type: String,
      enum: ["SUPER_ADMIN", "PLATFORM_ADMIN", "SUPPORT_ADMIN"],
      default: "SUPPORT_ADMIN",
    },

    status: {
      type: String,
      enum: ["ACTIVE", "INACTIVE", "SUSPENDED"],
      default: "ACTIVE",
      index: true,
    },

    permissions: {
      type: [String],
      default: [],
    },

    lastLoginAt: {
      type: Date,
      default: null,
    },

    passwordChangedAt: {
      type: Date,
      default: null,
    },

    failedLoginAttempts: {
      type: Number,
      default: 0,
      min: 0,
    },

    lockedUntil: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

const PlatformUser =
  mongoose.models.PlatformUser ||
  mongoose.model("PlatformUser", platformUserSchema);

export default PlatformUser;