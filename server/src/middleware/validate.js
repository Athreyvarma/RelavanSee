import { validationError } from "../utils/errors.js";

/**
 * Wraps a pure validator function returning { ok, value, message, details }.
 * Attaches sanitized input to req.validated without touching raw req.body downstream.
 */
export function validateRequest(validatorFn, source = "body") {
  return (req, res, next) => {
    const result = validatorFn(req[source] || {});
    if (!result.ok) {
      return next(validationError(result.message, result.details));
    }
    req.validated = {
      ...(req.validated || {}),
      [source]: result.value,
    };
    return next();
  };
}
