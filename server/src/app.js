import express from "express";
import { fileURLToPath } from "node:url";
import { loadConfig } from "./config/environment.js";
import { isDatabaseConnected } from "./config/database.js";
import { LIMITS } from "./constants/limits.js";
import {
  createCorsMiddleware,
  createSecurityMiddleware,
} from "./middleware/security.js";
import { createApiRateLimiter } from "./middleware/rateLimiter.js";
import { attachSessionOwner } from "./middleware/session.js";
import {
  createErrorHandler,
  notFoundApiHandler,
} from "./middleware/errorHandler.js";
import { createGitHubProvider } from "./integrations/github/githubProvider.js";
import { createHackathonProvider } from "./integrations/hackathon/hackathonProvider.js";
import { createMockProvider } from "./integrations/search/mockProvider.js";
import { createSearchCacheRepository } from "./integrations/search/cacheRepository.js";
import { createSearchOrchestrator } from "./integrations/search/searchOrchestrator.js";
import { createHistoryRepository } from "./modules/history/repository.js";
import { createHistoryService } from "./modules/history/service.js";
import { createHistoryController } from "./modules/history/controller.js";
import { createHistoryRoutes } from "./modules/history/routes.js";
import { createAnalysisService } from "./modules/analysis/service.js";
import { createAnalysisController } from "./modules/analysis/controller.js";
import { createAnalysisRoutes } from "./modules/analysis/routes.js";
import { createHealthController } from "./modules/health/controller.js";
import { createHealthRoutes } from "./modules/health/routes.js";
import { createDashboardController } from "./modules/dashboard/controller.js";
import { createDashboardRoutes } from "./modules/dashboard/routes.js";

const DEFAULT_DIST_DIR = fileURLToPath(
  new URL("../../client/dist", import.meta.url),
);

export function createApp(overrides = {}) {
  const config = overrides.config || loadConfig();
  const checkDbConnected =
    overrides.isDatabaseConnected || isDatabaseConnected;

  const historyRepository =
    overrides.historyRepository || createHistoryRepository();

  const cacheRepository =
    overrides.cacheRepository ||
    createSearchCacheRepository({ isConnected: checkDbConnected });

  let searchOrchestrator = overrides.searchOrchestrator;
  if (!searchOrchestrator) {
    const providers = config.mockMode
      ? [createMockProvider()]
      : [
          createGitHubProvider({ token: config.githubToken }),
          createHackathonProvider({
            provider: config.searchProvider,
            apiKey: config.searchApiKey,
            searchEngineId: config.searchEngineId,
          }),
        ];
    searchOrchestrator = createSearchOrchestrator({
      providers,
      cacheRepository,
      mockMode: config.mockMode,
    });
  }

  const historyService = createHistoryService({
    repository: historyRepository,
    isDatabaseConnected: checkDbConnected,
  });

  const analysisService = createAnalysisService({
    searchOrchestrator,
    suggestionProvider: overrides.suggestionProvider,
    historyRepository,
    isDatabaseConnected: checkDbConnected,
  });

  const healthController = createHealthController({
    isDatabaseConnected: checkDbConnected,
    config,
    getProviderNames: () => searchOrchestrator.getProviderNames(),
  });

  const analysisController = createAnalysisController({
    analysisService,
    config,
  });

  const historyController = createHistoryController({
    historyService,
    config,
  });

  const dashboardController = createDashboardController({
    historyService,
  });

  const app = express();
  if (config.isProduction) {
    app.set("trust proxy", 1);
  }

  app.use(createSecurityMiddleware());
  if (config.corsOrigin) {
    app.use(createCorsMiddleware(config.corsOrigin));
  }
  app.use(express.json({ limit: LIMITS.BODY_SIZE_LIMIT }));
  app.use(attachSessionOwner);

  app.use("/api", createHealthRoutes(healthController));
  const enableRateLimit = overrides.enableRateLimit !== false;
  if (enableRateLimit) {
    app.use("/api", createApiRateLimiter());
  }


  app.use(
    "/api",
    createAnalysisRoutes(analysisController, { enableRateLimit }),
  );
  app.use("/api", createHistoryRoutes(historyController));
  app.use("/api", createDashboardRoutes(dashboardController));

  // Ensure unknown API paths always return JSON 404 before SPA fallback.
  app.use("/api", notFoundApiHandler);

  const distDir = overrides.distDir || DEFAULT_DIST_DIR;
  app.use(express.static(distDir));
  // Express 5 wildcard syntax for SPA client-side routing refreshes.
  // Passing { root: distDir } avoids dotfile checks on parent directory segments.
  app.get("/{*path}", (req, res, next) => {
    res.sendFile("index.html", { root: distDir }, (err) => {
      if (err) next(err);
    });
  });

  app.use(createErrorHandler({ isProduction: config.isProduction }));
  return app;
}
