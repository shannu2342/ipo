import dotenv from "dotenv";

const bootEnv = process.env.NODE_ENV || "development";
dotenv.config({ path: ".env", quiet: true });
dotenv.config({ path: `.env.${bootEnv}`, quiet: true, override: true });

const placeholderSecrets = new Set([
  "change-this-in-production",
  "change-this-secret",
  "replace-with-strong-secret",
  "CHANGE_ME_TO_A_LONG_RANDOM_SECRET",
]);

const parsePositiveInteger = (value, fallback, label) => {
  if (value === undefined || value === null || value === "") {
    return fallback;
  }

  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new Error(`${label} must be a positive integer.`);
  }

  return Math.floor(parsed);
};

const parseBoolean = (value, fallback = false) => {
  if (value === undefined || value === null || value === "") {
    return fallback;
  }

  return value === "true" || value === "1";
};

const requireString = (name, { allowEmpty = false } = {}) => {
  const value = process.env[name];

  if (value === undefined) {
    throw new Error(`${name} is required.`);
  }

  if (!allowEmpty && String(value).trim() === "") {
    throw new Error(`${name} cannot be empty.`);
  }

  return String(value);
};

const nodeEnv = process.env.NODE_ENV || "development";
const isProduction = nodeEnv === "production";

const jwtSecret = requireString("JWT_SECRET");
if (isProduction && placeholderSecrets.has(jwtSecret)) {
  throw new Error("JWT_SECRET is using a placeholder value. Set a strong random secret in production.");
}
if (isProduction && jwtSecret.length < 32) {
  throw new Error("JWT_SECRET must be at least 32 characters in production.");
}

const rawAllowedOrigins = (process.env.ALLOWED_ORIGINS || process.env.FRONTEND_ORIGIN || "")
  .split(",")
  .map((entry) => entry.trim())
  .filter(Boolean);

if (rawAllowedOrigins.length === 0) {
  throw new Error("ALLOWED_ORIGINS (or FRONTEND_ORIGIN) is required.");
}

const allowedOrigins = rawAllowedOrigins;
const allowAnyOrigin = allowedOrigins.includes("*");

if (isProduction && allowAnyOrigin) {
  throw new Error("ALLOWED_ORIGINS cannot include '*' in production.");
}

const mysqlHost = requireString("MYSQL_HOST");
const mysqlPort = parsePositiveInteger(process.env.MYSQL_PORT, 3306, "MYSQL_PORT");
const mysqlUser = requireString("MYSQL_USER");
const mysqlPassword = requireString("MYSQL_PASSWORD", { allowEmpty: true });
const mysqlDatabase = requireString("MYSQL_DATABASE");
if (isProduction && mysqlPassword.trim().length === 0) {
  throw new Error("MYSQL_PASSWORD cannot be empty in production.");
}

const config = {
  env: {
    nodeEnv,
    isProduction,
  },
  api: {
    port: parsePositiveInteger(process.env.API_PORT, 3001, "API_PORT"),
    trustProxy: parseBoolean(process.env.TRUST_PROXY, false),
    jsonBodyLimit: process.env.JSON_BODY_LIMIT || "1mb",
    rateLimitWindowMs: parsePositiveInteger(
      process.env.API_RATE_LIMIT_WINDOW_MS,
      15 * 60 * 1000,
      "API_RATE_LIMIT_WINDOW_MS"
    ),
    rateLimitMax: parsePositiveInteger(process.env.API_RATE_LIMIT_MAX, 300, "API_RATE_LIMIT_MAX"),
    authRateLimitMax: parsePositiveInteger(process.env.AUTH_RATE_LIMIT_MAX, 30, "AUTH_RATE_LIMIT_MAX"),
  },
  auth: {
    jwtSecret,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
    enablePublicSignup: parseBoolean(process.env.ENABLE_PUBLIC_SIGNUP, !isProduction),
  },
  frontend: {
    serveStatic: parseBoolean(process.env.SERVE_FRONTEND, false),
    distDir: process.env.FRONTEND_DIST_DIR || "../frontend/dist",
    staticMaxAge: process.env.FRONTEND_STATIC_MAX_AGE || (isProduction ? "1d" : 0),
  },
  security: {
    enableCsp: parseBoolean(process.env.ENABLE_CSP, isProduction),
    cspReportOnly: parseBoolean(process.env.CSP_REPORT_ONLY, false),
    hstsMaxAge: parsePositiveInteger(process.env.HSTS_MAX_AGE, 31536000, "HSTS_MAX_AGE"),
    hstsIncludeSubDomains: parseBoolean(process.env.HSTS_INCLUDE_SUBDOMAINS, true),
    hstsPreload: parseBoolean(process.env.HSTS_PRELOAD, false),
  },
  logging: {
    enableRequestLogs: parseBoolean(process.env.ENABLE_REQUEST_LOGS, true),
    skipHealthLogs: parseBoolean(process.env.SKIP_HEALTH_LOGS, true),
  },
  cors: {
    allowedOrigins,
    allowAnyOrigin,
  },
  mysql: {
    host: mysqlHost,
    port: mysqlPort,
    user: mysqlUser,
    password: mysqlPassword,
    database: mysqlDatabase,
    connectionLimit: parsePositiveInteger(process.env.MYSQL_CONNECTION_LIMIT, 10, "MYSQL_CONNECTION_LIMIT"),
  },
};

export default Object.freeze(config);
