import { Router } from "express";
import { validateRequest } from "../../middleware/validate.js";
import { createAnalysisRateLimiter } from "../../middleware/rateLimiter.js";
import { validateAnalyzeIdeaBody } from "./validator.js";

export function createAnalysisRoutes(analysisController, { enableRateLimit = true } = {}) {
  const router = Router();
  const middlewares = [];
  if (enableRateLimit) {
    middlewares.push(createAnalysisRateLimiter());
  }
  middlewares.push(validateRequest(validateAnalyzeIdeaBody, "body"));
  router.post("/check-idea", ...middlewares, analysisController.analyze);
  return router;
}
