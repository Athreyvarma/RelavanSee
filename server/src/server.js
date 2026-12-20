import "dotenv/config";
import { loadConfig } from "./config/environment.js";
import { connectDatabase, disconnectDatabase } from "./config/database.js";
import { logger } from "./utils/logger.js";
import { createApp } from "./app.js";

const config = loadConfig();
const app = createApp({ config });

const server = app.listen(config.port, "0.0.0.0", () => {
  logger.info("RelavanSee server listening", {
    port: config.port,
    env: config.nodeEnv,
    mockMode: config.mockMode,
  });
});

if (config.mongodbUri) {
  connectDatabase(config.mongodbUri);
} else {
  logger.warn("MONGODB_URI not set. Starting without database persistence.");
}

async function shutdown(signal) {
  logger.info("Graceful shutdown started", { signal });
  server.close(async () => {
    await disconnectDatabase();
    process.exit(0);
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
