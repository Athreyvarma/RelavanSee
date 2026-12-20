export function sendSuccess(res, data, message = "OK", status = 200) {
  return res.status(status).json({
    success: true,
    data,
    message,
  });
}

export function sendError(res, status, code, message, details = undefined) {
  const error = { code, message };
  if (details !== undefined) {
    error.details = details;
  }
  return res.status(status).json({
    success: false,
    error,
  });
}
