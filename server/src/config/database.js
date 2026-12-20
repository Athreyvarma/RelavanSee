import mongoose from "mongoose";
import { logger } from "../utils/logger.js";

let retryTimer = null;
let isShuttingDown = false;

export function isDatabaseConnected() {
  return mongoose.connection.readyState === 1;
}

export async function connectDatabase(mongodbUri) {
  if (!mongodbUri) {
    logger.warn("MONGODB_URI is not configured. History and search caching are disabled.");
    return false;
  }

  try {
    await mongoose.connect(mongodbUri, {
      serverSelectionTimeoutMS: 5000,
    });
    logger.info("Connected to MongoDB.");
    return true;
  } catch (error) {
    // Log only the error name/code, never the connection string.
    logger.warn("MongoDB unavailable. Retrying in 30 seconds.", {
      reason: error?.name || "ConnectionError",
    });
    if (!isShuttingDown) {
      retryTimer = setTimeout(() => {
        connectDatabase(mongodbUri);
      }, 30000);
      retryTimer.unref?.();
    }
    return false;
  }
}

export async function disconnectDatabase() {
  isShuttingDown = true;
  if (retryTimer) {
    clearTimeout(retryTimer);
    retryTimer = null;
  }
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    logger.info("Disconnected from MongoDB.");
  }
}
