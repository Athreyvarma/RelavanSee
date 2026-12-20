import { sendSuccess } from "../../utils/response.js";

export function createHealthController({
  isDatabaseConnected,
  config,
  getProviderNames = () => ["github"],
}) {
  return {
    getHealth(req, res) {
      const dbConnected = isDatabaseConnected();
      return sendSuccess(
        res,
        {
          app: "RelavanSee",
          status: "ok",
          database: dbConnected ? "connected" : "disconnected",
          mockMode: Boolean(config?.mockMode),
          providers: getProviderNames(),
          timestamp: new Date().toISOString(),
        },
        "Service is healthy.",
      );
    },
  };
}
