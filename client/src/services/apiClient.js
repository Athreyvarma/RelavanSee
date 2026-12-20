export class ApiError extends Error {
  constructor(message, { status = 0, code = "REQUEST_ERROR" } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

/**
 * Shared fetch wrapper using relative /api paths (Vite proxies in dev,
 * Express serves both API and SPA in production).
 */
export async function apiRequest(path, options = {}) {
  const headers = {
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...(options.headers || {}),
  };

  let response;
  try {
    response = await fetch(`/api${path}`, {
      credentials: "same-origin",
      ...options,
      headers,
    });
  } catch {
    throw new ApiError(
      "Could not reach the RelavanSee server. Check your connection and try again.",
      { status: 0, code: "NETWORK_ERROR" },
    );
  }

  const contentType = response.headers.get("content-type") || "";
  let payload = null;
  if (contentType.includes("application/json")) {
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
  }

  if (!response.ok || (payload && payload.success === false)) {
    const message =
      payload?.error?.message ||
      (response.status === 503
        ? "This service is temporarily unavailable."
        : `Request failed with status ${response.status}.`);
    const code = payload?.error?.code || "HTTP_ERROR";
    throw new ApiError(message, { status: response.status, code });
  }

  if (!payload || typeof payload !== "object") {
    throw new ApiError("Received an unexpected non-JSON response from server.", {
      status: response.status,
      code: "INVALID_RESPONSE",
    });
  }

  return payload.data;
}
