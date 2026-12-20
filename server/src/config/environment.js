export function loadConfig(env = process.env) {
  const nodeEnv = env.NODE_ENV || "development";
  const isProduction = nodeEnv === "production";
  const parsedPort = Number.parseInt(env.PORT || "5500", 10);
  const port = Number.isFinite(parsedPort) && parsedPort > 0 ? parsedPort : 5500;

  const requestedProvider = (env.SEARCH_PROVIDER || "").trim().toLowerCase();
  const validProviders = new Set(["google", "serper", "brave"]);
  const searchProvider = validProviders.has(requestedProvider)
    ? requestedProvider
    : "";

  // MOCK_MODE defaults to false and is always disabled in production.
  const mockMode = !isProduction && env.MOCK_MODE === "true";

  // Secure cookies default to true in production (HTTPS on Render).
  // COOKIE_SECURE=false allows testing a local HTTP production build if explicitly set.
  const cookieSecure =
    env.COOKIE_SECURE === "true"
      ? true
      : env.COOKIE_SECURE === "false"
        ? false
        : isProduction;

  return {
    nodeEnv,
    isProduction,
    port,
    mongodbUri: (env.MONGODB_URI || "").trim(),
    githubToken: (env.GITHUB_TOKEN || "").trim(),
    searchProvider,
    searchApiKey: (env.SEARCH_API_KEY || "").trim(),
    searchEngineId: (env.SEARCH_ENGINE_ID || "").trim(),
    mockMode,
    cookieSecure,
    corsOrigin: (env.CORS_ORIGIN || "").trim(),
  };
}
