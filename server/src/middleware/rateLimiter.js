import { rateLimit } from "express-rate-limit";
import { sendError } from "../utils/response.js";

export function createApiRateLimiter({ windowMs = 15 * 60 * 1000, max = 120 } = {}) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      sendError(
        res,
        429,
        "RATE_LIMITED",
        "Too many API requests. Please wait a few minutes and try again.",
      );
    },
  });
}

export function createAnalysisRateLimiter({ windowMs = 60 * 1000, max = 15 } = {}) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      sendError(
        res,
        429,
        "RATE_LIMITED",
        "Analysis limit reached for this minute. Please wait briefly before retrying.",
      );
    },
  });
}
