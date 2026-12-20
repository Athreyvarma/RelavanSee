export class AppError extends Error {
  constructor(status, code, message, details = undefined) {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const validationError = (message, details) =>
  new AppError(400, "VALIDATION_ERROR", message, details);

export const notFoundError = (message = "Resource not found.") =>
  new AppError(404, "NOT_FOUND", message);

export const rateLimitError = (
  message = "Too many requests. Please wait a moment and try again.",
) => new AppError(429, "RATE_LIMITED", message);

export const badGatewayError = (
  message = "An external search service returned an invalid response.",
) => new AppError(502, "BAD_UPSTREAM_RESPONSE", message);

export const serviceUnavailableError = (
  message = "Service is temporarily unavailable. Please try again later.",
) => new AppError(503, "SERVICE_UNAVAILABLE", message);
