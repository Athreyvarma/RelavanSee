import { AppError } from "../utils/errors.js";
import { sendError } from "../utils/response.js";
import { logger } from "../utils/logger.js";

export function notFoundApiHandler(req, res) {
  return sendError(
    res,
    404,
    "NOT_FOUND",
    `Unknown API route: ${req.method} ${req.originalUrl}`,
  );
}

export function createErrorHandler({ isProduction = false } = {}) {
  return (err, req, res, _next) => {
    if (res.headersSent) return;

    // Handle invalid JSON body syntax or payload-too-large from express.json()
    if (err?.type === "entity.parse.failed") {
      return sendError(res, 400, "INVALID_JSON", "Request body must be valid JSON.");
    }
    if (err?.type === "entity.too.large") {
      return sendError(res, 413, "PAYLOAD_TOO_LARGE", "Request body is too large.");
    }

    if (err instanceof AppError) {
      return sendError(res, err.status, err.code, err.message, err.details);
    }

    if (err?.name === "CastError") {
      return sendError(res, 400, "VALIDATION_ERROR", "Invalid identifier format.");
    }

    if (err?.name === "ValidationError") {
      return sendError(
        res,
        400,
        "VALIDATION_ERROR",
        "Submitted data failed schema validation.",
      );
    }

    // Never expose raw stack traces or sensitive internals in production responses.
    logger.error("Unhandled server error", {
      name: err?.name || "Error",
      path: req.path,
      method: req.method,
      ...(isProduction ? {} : { message: err?.message }),
    });

    return sendError(
      res,
      500,
      "INTERNAL_ERROR",
      "An unexpected error occurred while processing the request.",
    );
  };
}
