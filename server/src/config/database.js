import mongoose from "mongoose";
import config from "./environment.js";

export const connectMasterDatabase = async () => {
  try {
    await mongoose.connect(config.MONGO_URI, {
      maxPoolSize: 20,
      minPoolSize: 2,
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    });

    console.log("Master MongoDB connected successfully");
    console.log(`Database: ${mongoose.connection.name}`);

    return mongoose.connection;
  } catch (error) {
    console.error("Master MongoDB connection failed:", error.message);
    throw error;
  }
};

mongoose.connection.on("disconnected", () => {
  console.warn("Master MongoDB disconnected");
});

mongoose.connection.on("error", (error) => {
  console.error("Master MongoDB error:", error.message);
});

export const disconnectMasterDatabase = async () => {
  await mongoose.disconnect();
  console.log("Master MongoDB connection closed");
};