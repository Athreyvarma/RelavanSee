import helmet from "helmet";

/**
 * Configure Helmet security headers compatible with our Vite/React build.
 * Recharts and Tailwind inject inline styles at runtime, so style-src allows 'unsafe-inline'.
 */
export function createSecurityMiddleware() {
  return helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
        imgSrc: ["'self'", "data:", "https:"],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
        upgradeInsecureRequests: null,
      },
    },
    crossOriginEmbedderPolicy: false,
  });
}

/**
 * Minimal CORS handler: same-origin by default. Only echoes allowed origins
 * listed explicitly in CORS_ORIGIN.
 */
export function createCorsMiddleware(corsOriginEnv = "") {
  const allowedOrigins = new Set(
    corsOriginEnv
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean),
  );

  return (req, res, next) => {
    const origin = req.headers.origin;
    if (origin && allowedOrigins.has(origin)) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Access-Control-Allow-Credentials", "true");
      res.setHeader("Access-Control-Allow-Methods", "GET,POST,DELETE,OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type");
      if (req.method === "OPTIONS") {
        return res.status(204).end();
      }
    }
    return next();
  };
}
