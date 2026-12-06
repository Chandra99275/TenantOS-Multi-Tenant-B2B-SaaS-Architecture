import mongoose from "mongoose";

const permissionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    subject: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    action: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    resource: {
      type: String,
      default: "all",
      lowercase: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    isSystemPermission: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

permissionSchema.index({ slug: 1 }, { unique: true });
permissionSchema.index({ subject: 1, action: 1, resource: 1 }, { unique: true });

const Permission =
  mongoose.models.Permission ||
  mongoose.model("Permission", permissionSchema);

export default Permission;