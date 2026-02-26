import cors from "cors";
import express from "express";
import helmet from "helmet";
import multer from "multer";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import rateLimit from "express-rate-limit";
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { EventEmitter } from "node:events";

import config from "./config.js";
import { closePool, getPool, query, withTransaction } from "./db.js";

const app = express();
const apiPort = config.api.port;
const jwtSecret = config.auth.jwtSecret;
const jwtExpiresIn = config.auth.jwtExpiresIn;
const isProduction = config.env.isProduction;
const trustProxy = config.api.trustProxy;
const jsonBodyLimit = config.api.jsonBodyLimit;
const rateLimitWindowMs = config.api.rateLimitWindowMs;
const apiRateLimitMax = config.api.rateLimitMax;
const authRateLimitMax = config.api.authRateLimitMax;
const enablePublicSignup = config.auth.enablePublicSignup;
const allowedOrigins = config.cors.allowedOrigins;
const allowAnyOrigin = config.cors.allowAnyOrigin;
const serveFrontend = config.frontend.serveStatic;
const frontendStaticMaxAge = config.frontend.staticMaxAge;
const enableCsp = config.security.enableCsp;
const cspReportOnly = config.security.cspReportOnly;
const enableRequestLogs = config.logging.enableRequestLogs;
const skipHealthLogs = config.logging.skipHealthLogs;
let isShuttingDown = false;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname);
const frontendDistRoot = path.resolve(projectRoot, config.frontend.distDir);
const uploadsRoot = path.join(projectRoot, "uploads");
const gmpEvents = new EventEmitter();
gmpEvents.setMaxListeners(200);

fs.mkdirSync(path.join(uploadsRoot, "images"), { recursive: true });

if (serveFrontend) {
  const indexPath = path.join(frontendDistRoot, "index.html");
  if (!fs.existsSync(indexPath)) {
    throw new Error(
      `SERVE_FRONTEND is enabled but frontend build is missing. Expected file: ${indexPath}. Run 'npm run build'.`
    );
  }
}

const corsOptions = {
  origin(origin, callback) {
    if (!origin || allowAnyOrigin || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }

    callback(new Error("CORS not allowed for this origin"));
  },
};

const apiLimiter = rateLimit({
  windowMs: rateLimitWindowMs,
  max: apiRateLimitMax,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many requests. Please try again later." },
});

const authLimiter = rateLimit({
  windowMs: rateLimitWindowMs,
  max: authRateLimitMax,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many authentication attempts. Please try again later." },
});

app.disable("x-powered-by");
if (trustProxy) {
  app.set("trust proxy", 1);
}

const parseRequestId = (value) => {
  if (Array.isArray(value)) {
    return value.length ? String(value[0]).trim() : "";
  }

  return String(value || "").trim();
};

const shouldSkipRequestLog = (pathName) => {
  if (!skipHealthLogs) {
    return false;
  }

  return pathName === "/api/health" || pathName === "/api/live" || pathName === "/api/ready";
};

const toDurationMs = (startTime) => Number((Number(process.hrtime.bigint() - startTime) / 1e6).toFixed(2));

const helmetOptions = {
  crossOriginResourcePolicy: { policy: "cross-origin" },
  hsts: isProduction
    ? {
        maxAge: config.security.hstsMaxAge,
        includeSubDomains: config.security.hstsIncludeSubDomains,
        preload: config.security.hstsPreload,
      }
    : false,
  contentSecurityPolicy: enableCsp
    ? {
        reportOnly: cspReportOnly,
        directives: {
          defaultSrc: ["'self'"],
          baseUri: ["'self'"],
          frameAncestors: ["'none'"],
          objectSrc: ["'none'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", "data:", "blob:", "https:"],
          fontSrc: ["'self'", "data:", "https:"],
          connectSrc: ["'self'", "https:", "wss:", "ws:"],
          mediaSrc: ["'self'", "data:", "blob:", "https:"],
          frameSrc: ["'self'", "https://www.youtube.com", "https://www.youtube-nocookie.com"],
          formAction: ["'self'"],
          upgradeInsecureRequests: isProduction ? [] : null,
        },
      }
    : false,
};

app.use((req, res, next) => {
  const requestId = parseRequestId(req.headers["x-request-id"]) || randomUUID();
  const startedAt = process.hrtime.bigint();

  req.requestId = requestId;
  res.setHeader("X-Request-Id", requestId);

  res.on("finish", () => {
    if (!enableRequestLogs || shouldSkipRequestLog(req.path)) {
      return;
    }

    console.log(
      JSON.stringify({
        level: "info",
        msg: "request_completed",
        request_id: requestId,
        method: req.method,
        path: req.originalUrl,
        status: res.statusCode,
        duration_ms: toDurationMs(startedAt),
        ip: req.ip,
        user_agent: req.headers["user-agent"] || "",
      })
    );
  });

  next();
});

app.use(helmet(helmetOptions));
app.use(cors(corsOptions));
app.use("/api/auth", authLimiter);
app.use("/api", apiLimiter);
app.use(express.json({ limit: jsonBodyLimit }));
app.use(express.urlencoded({ extended: true, limit: jsonBodyLimit }));
app.use("/uploads", express.static(uploadsRoot, { maxAge: isProduction ? "1d" : 0 }));

const asyncHandler = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};

const hasOwn = (object, key) => Object.prototype.hasOwnProperty.call(object, key);

const pickFields = (payload, allowedFields) => {
  const data = {};

  for (const field of allowedFields) {
    if (hasOwn(payload, field) && payload[field] !== undefined) {
      data[field] = payload[field];
    }
  }

  return data;
};

const buildSetStatement = (payload) => {
  const keys = Object.keys(payload);
  if (!keys.length) {
    return { clause: "", values: [] };
  }

  return {
    clause: keys.map((key) => `\`${key}\` = ?`).join(", "),
    values: keys.map((key) => payload[key]),
  };
};

const buildInsertStatement = (payload) => {
  const keys = Object.keys(payload);
  const columns = keys.map((key) => `\`${key}\``).join(", ");
  const placeholders = keys.map(() => "?").join(", ");
  const values = keys.map((key) => payload[key]);

  return { columns, placeholders, values };
};

const asBoolean = (value) => value === "true" || value === "1";

const asArray = (value) => {
  if (Array.isArray(value)) return value;
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
};

const parseAffiliateRow = (row) => ({
  ...row,
  show_on_pages: asArray(row.show_on_pages),
});

const stripSensitiveUser = (row) => ({
  id: row.id,
  email: row.email,
  created_at: row.created_at,
  updated_at: row.updated_at,
});

const issueToken = (user, role) =>
  jwt.sign(
    {
      userId: user.id,
      email: user.email,
      role,
    },
    jwtSecret,
    { expiresIn: jwtExpiresIn }
  );

const getBearerToken = (authorizationHeader) => {
  if (!authorizationHeader || !authorizationHeader.startsWith("Bearer ")) {
    return null;
  }

  return authorizationHeader.slice("Bearer ".length).trim();
};

const authRequired = asyncHandler(async (req, res, next) => {
  const token = getBearerToken(req.headers.authorization);
  if (!token) {
    res.status(401).json({ error: "Missing auth token" });
    return;
  }

  try {
    const decoded = jwt.verify(token, jwtSecret);
    req.auth = decoded;
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
});

const createHttpError = (status, message) => {
  const error = new Error(message);
  error.status = status;
  return error;
};

const hasAdminRole = (role) => role === "admin" || role === "super_admin";

const requireAdminRole = (req, res, next) => {
  if (!hasAdminRole(req.auth?.role)) {
    res.status(403).json({ error: "Admin access is required" });
    return;
  }

  next();
};

const adminQueryGuard = asyncHandler(async (req, _res, next) => {
  if (!asBoolean(req.query.admin)) {
    next();
    return;
  }

  const token = getBearerToken(req.headers.authorization);
  if (!token) {
    throw createHttpError(401, "Missing auth token");
  }

  let decoded;
  try {
    decoded = jwt.verify(token, jwtSecret);
  } catch {
    throw createHttpError(401, "Invalid or expired token");
  }

  if (!hasAdminRole(decoded.role)) {
    throw createHttpError(403, "Admin access is required");
  }

  req.auth = decoded;
  next();
});

const assertSelfOrAdmin = (req, userId) => {
  if (req.auth?.userId === userId || hasAdminRole(req.auth?.role)) {
    return;
  }

  throw createHttpError(403, "Access denied");
};

const sanitizeRelativePath = (input) => {
  const normalized = path.posix.normalize(String(input || "").replace(/\\/g, "/"));
  const trimmed = normalized.replace(/^\/+/, "");

  if (!trimmed || trimmed.startsWith("..")) {
    throw new Error("Invalid file path");
  }

  return trimmed;
};

const resolveUploadPath = ({ url, filePath }) => {
  if (filePath) {
    const fromPath = sanitizeRelativePath(filePath);
    return fromPath.startsWith("uploads/") ? fromPath.slice("uploads/".length) : fromPath;
  }

  if (!url) {
    throw new Error("File path or URL is required");
  }

  let pathname = url;

  if (url.startsWith("http://") || url.startsWith("https://")) {
    pathname = new URL(url).pathname;
  }

  if (pathname.startsWith("/uploads/")) {
    pathname = pathname.slice("/uploads/".length);
  }

  return sanitizeRelativePath(pathname);
};

const toSsePayload = (event, payload) => `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`;

const createImageStorage = () =>
  multer.diskStorage({
    destination(_req, _file, callback) {
      const destinationPath = path.join(uploadsRoot, "images");
      fs.mkdirSync(destinationPath, { recursive: true });
      callback(null, destinationPath);
    },
    filename(_req, file, callback) {
      const extension = path.extname(file.originalname || "") || ".bin";
      callback(null, `${Date.now()}-${randomUUID()}${extension}`);
    },
  });

const imageUpload = multer({
  storage: createImageStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter(_req, file, callback) {
    const isImage = /^image\/(jpeg|jpg|png|gif|webp)$/i.test(file.mimetype);
    if (!isImage) {
      callback(new Error("Only JPG, PNG, GIF, and WEBP images are allowed"));
      return;
    }

    callback(null, true);
  },
});

const fetchOne = async (sql, params = []) => {
  const rows = await query(sql, params);
  return rows.length ? rows[0] : null;
};

const ensureDashboardStats = async () => {
  const existing = await fetchOne("SELECT * FROM dashboard_stats LIMIT 1");
  if (existing) {
    return existing;
  }

  const id = randomUUID();
  await query(
    `INSERT INTO dashboard_stats (id, total_ipos, active_ipos, total_news, total_jobs, total_referrals, total_earnings, last_updated)
     VALUES (?, 0, 0, 0, 0, 0, 0, NOW())`,
    [id]
  );

  return fetchOne("SELECT * FROM dashboard_stats WHERE id = ?", [id]);
};

const getUserWithProfileByEmail = async (email) => {
  const rows = await query(
    `SELECT
      u.id,
      u.email,
      u.password_hash,
      u.created_at,
      u.updated_at,
      p.id AS profile_id,
      p.role,
      p.full_name,
      p.avatar_url,
      p.created_at AS profile_created_at,
      p.updated_at AS profile_updated_at
    FROM users u
    LEFT JOIN user_profiles p ON p.user_id = u.id
    WHERE u.email = ?
    LIMIT 1`,
    [email]
  );

  return rows.length ? rows[0] : null;
};

const getUserWithProfileById = async (userId) => {
  const rows = await query(
    `SELECT
      u.id,
      u.email,
      u.created_at,
      u.updated_at,
      p.id AS profile_id,
      p.role,
      p.full_name,
      p.avatar_url,
      p.created_at AS profile_created_at,
      p.updated_at AS profile_updated_at
    FROM users u
    LEFT JOIN user_profiles p ON p.user_id = u.id
    WHERE u.id = ?
    LIMIT 1`,
    [userId]
  );

  return rows.length ? rows[0] : null;
};

const ensureUserProfile = async (userId, fullName = null) => {
  const existing = await fetchOne("SELECT * FROM user_profiles WHERE user_id = ? LIMIT 1", [userId]);
  if (existing) {
    return existing;
  }

  const profileId = randomUUID();
  await query(
    `INSERT INTO user_profiles (id, user_id, role, full_name, avatar_url)
     VALUES (?, ?, 'user', ?, NULL)`,
    [profileId, userId, fullName]
  );

  return fetchOne("SELECT * FROM user_profiles WHERE user_id = ? LIMIT 1", [userId]);
};

const toAuthResponse = (joinedUserRow) => {
  const role = joinedUserRow.role || "user";
  return {
    user: {
      id: joinedUserRow.id,
      email: joinedUserRow.email,
    },
    profile: {
      id: joinedUserRow.profile_id,
      user_id: joinedUserRow.id,
      role,
      full_name: joinedUserRow.full_name,
      avatar_url: joinedUserRow.avatar_url,
      created_at: joinedUserRow.profile_created_at,
      updated_at: joinedUserRow.profile_updated_at,
    },
    token: issueToken(joinedUserRow, role),
  };
};

const generateReferralCode = async () => {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const candidate = Math.random().toString(36).slice(2, 10).toUpperCase();
    const existing = await fetchOne("SELECT id FROM referrals WHERE referral_code = ? LIMIT 1", [candidate]);
    if (!existing) {
      return candidate;
    }
  }

  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 4)}`.toUpperCase();
};

const buildHealthPayload = () => ({
  ok: true,
  status: isShuttingDown ? "shutting_down" : "live",
  service: "finance-hub-mysql-api",
  uptime_seconds: Math.floor(process.uptime()),
  timestamp: new Date().toISOString(),
});

app.get(
  "/api/live",
  asyncHandler(async (_req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.json(buildHealthPayload());
  })
);

app.get(
  "/api/health",
  asyncHandler(async (_req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.json(buildHealthPayload());
  })
);

app.get(
  "/api/ready",
  asyncHandler(async (_req, res) => {
    res.setHeader("Cache-Control", "no-store");

    if (isShuttingDown) {
      res.status(503).json({
        ok: false,
        status: "shutting_down",
        timestamp: new Date().toISOString(),
      });
      return;
    }

    try {
      await getPool().query("SELECT 1");
      res.json({ ok: true, status: "ready", timestamp: new Date().toISOString() });
    } catch {
      res.status(503).json({
        ok: false,
        status: "db_unavailable",
        timestamp: new Date().toISOString(),
      });
    }
  })
);

// IPO routes
app.get(
  "/api/ipos",
  asyncHandler(async (req, res) => {
    const conditions = [];
    const values = [];

    if (req.query.status) {
      conditions.push("status = ?");
      values.push(String(req.query.status));
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const rows = await query(`SELECT * FROM ipos ${whereClause} ORDER BY open_date DESC`, values);
    res.json(rows);
  })
);

app.get(
  "/api/ipos/:id",
  asyncHandler(async (req, res) => {
    const row = await fetchOne("SELECT * FROM ipos WHERE id = ? LIMIT 1", [req.params.id]);
    if (!row) {
      res.status(404).json({ error: "IPO not found" });
      return;
    }

    res.json(row);
  })
);

app.post(
  "/api/ipos",
  authRequired,
  requireAdminRole,
  asyncHandler(async (req, res) => {
    const id = req.body.id || randomUUID();
    const payload = {
      id,
      ...pickFields(req.body, [
        "company_name",
        "price_band",
        "issue_size",
        "open_date",
        "close_date",
        "listing_date",
        "allotment_date",
        "status",
        "subscription_status",
        "exchange",
        "lot_size",
        "estimated_listing",
      ]),
    };

    const { columns, placeholders, values } = buildInsertStatement(payload);
    await query(`INSERT INTO ipos (${columns}) VALUES (${placeholders})`, values);
    const created = await fetchOne("SELECT * FROM ipos WHERE id = ? LIMIT 1", [id]);
    res.status(201).json(created);
  })
);

app.put(
  "/api/ipos/:id",
  authRequired,
  requireAdminRole,
  asyncHandler(async (req, res) => {
    const updates = pickFields(req.body, [
      "company_name",
      "price_band",
      "issue_size",
      "open_date",
      "close_date",
      "listing_date",
      "allotment_date",
      "status",
      "subscription_status",
      "exchange",
      "lot_size",
      "estimated_listing",
    ]);

    const { clause, values } = buildSetStatement(updates);
    if (!clause) {
      const existing = await fetchOne("SELECT * FROM ipos WHERE id = ? LIMIT 1", [req.params.id]);
      if (!existing) {
        res.status(404).json({ error: "IPO not found" });
        return;
      }

      res.json(existing);
      return;
    }

    const result = await query(`UPDATE ipos SET ${clause} WHERE id = ?`, [...values, req.params.id]);
    if (result.affectedRows === 0) {
      res.status(404).json({ error: "IPO not found" });
      return;
    }

    const updated = await fetchOne("SELECT * FROM ipos WHERE id = ? LIMIT 1", [req.params.id]);
    res.json(updated);
  })
);

app.delete(
  "/api/ipos/:id",
  authRequired,
  requireAdminRole,
  asyncHandler(async (req, res) => {
    const result = await query("DELETE FROM ipos WHERE id = ?", [req.params.id]);
    if (result.affectedRows === 0) {
      res.status(404).json({ error: "IPO not found" });
      return;
    }

    res.status(204).send();
  })
);

// GMP routes
app.get(
  "/api/gmp/ipo/:ipoId",
  asyncHandler(async (req, res) => {
    const rows = await query(
      "SELECT * FROM ipo_gmp_history WHERE ipo_id = ? ORDER BY date ASC",
      [req.params.ipoId]
    );
    res.json(rows);
  })
);

app.get(
  "/api/gmp/latest/:ipoId",
  asyncHandler(async (req, res) => {
    const rows = await query(
      "SELECT * FROM ipo_gmp_history WHERE ipo_id = ? ORDER BY date DESC LIMIT 2",
      [req.params.ipoId]
    );
    res.json(rows);
  })
);

// GMP realtime stream (SSE)
app.get("/api/realtime/gmp", (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");

  if (typeof res.flushHeaders === "function") {
    res.flushHeaders();
  }

  res.write(": connected\n\n");

  const onUpdate = (payload) => {
    res.write(toSsePayload("gmp-update", payload));
  };

  gmpEvents.on("update", onUpdate);

  const heartbeat = setInterval(() => {
    res.write(": heartbeat\n\n");
  }, 30000);

  req.on("close", () => {
    clearInterval(heartbeat);
    gmpEvents.off("update", onUpdate);
    res.end();
  });
});

app.post(
  "/api/gmp",
  authRequired,
  requireAdminRole,
  asyncHandler(async (req, res) => {
    const payload = pickFields(req.body, ["ipo_id", "gmp_value", "date", "trend"]);
    if (!payload.ipo_id || payload.gmp_value === undefined || !payload.date) {
      res.status(400).json({ error: "ipo_id, gmp_value, and date are required" });
      return;
    }

    const upsertId = req.body.id || randomUUID();
    await query(
      `INSERT INTO ipo_gmp_history (id, ipo_id, gmp_value, date, trend)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         gmp_value = VALUES(gmp_value),
         trend = VALUES(trend)`,
      [upsertId, payload.ipo_id, payload.gmp_value, payload.date, payload.trend ?? null]
    );

    const row = await fetchOne(
      "SELECT * FROM ipo_gmp_history WHERE ipo_id = ? AND date = ? LIMIT 1",
      [payload.ipo_id, payload.date]
    );

    gmpEvents.emit("update", {
      type: "upsert",
      table: "ipo_gmp_history",
      record: row,
    });

    res.status(201).json(row);
  })
);

// News routes
app.get(
  "/api/news",
  adminQueryGuard,
  asyncHandler(async (req, res) => {
    const conditions = [];
    const values = [];
    const isAdmin = asBoolean(req.query.admin);

    if (!isAdmin) {
      conditions.push("status = 'published'");
    }

    if (req.query.category) {
      conditions.push("category = ?");
      values.push(String(req.query.category));
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const rows = await query(`SELECT * FROM news ${whereClause} ORDER BY publish_date DESC`, values);
    res.json(rows);
  })
);

app.get(
  "/api/news/:id",
  asyncHandler(async (req, res) => {
    const row = await fetchOne("SELECT * FROM news WHERE id = ? LIMIT 1", [req.params.id]);
    if (!row) {
      res.status(404).json({ error: "News item not found" });
      return;
    }

    res.json(row);
  })
);

app.post(
  "/api/news",
  authRequired,
  requireAdminRole,
  asyncHandler(async (req, res) => {
    const id = req.body.id || randomUUID();
    const payload = {
      id,
      ...pickFields(req.body, [
        "title",
        "summary",
        "content",
        "category",
        "author",
        "publish_date",
        "image_url",
        "status",
      ]),
    };

    const { columns, placeholders, values } = buildInsertStatement(payload);
    await query(`INSERT INTO news (${columns}) VALUES (${placeholders})`, values);
    const created = await fetchOne("SELECT * FROM news WHERE id = ? LIMIT 1", [id]);
    res.status(201).json(created);
  })
);

app.put(
  "/api/news/:id",
  authRequired,
  requireAdminRole,
  asyncHandler(async (req, res) => {
    const updates = pickFields(req.body, [
      "title",
      "summary",
      "content",
      "category",
      "author",
      "publish_date",
      "image_url",
      "status",
    ]);

    const { clause, values } = buildSetStatement(updates);
    if (!clause) {
      const existing = await fetchOne("SELECT * FROM news WHERE id = ? LIMIT 1", [req.params.id]);
      if (!existing) {
        res.status(404).json({ error: "News item not found" });
        return;
      }

      res.json(existing);
      return;
    }

    const result = await query(`UPDATE news SET ${clause} WHERE id = ?`, [...values, req.params.id]);
    if (result.affectedRows === 0) {
      res.status(404).json({ error: "News item not found" });
      return;
    }

    const updated = await fetchOne("SELECT * FROM news WHERE id = ? LIMIT 1", [req.params.id]);
    res.json(updated);
  })
);

app.delete(
  "/api/news/:id",
  authRequired,
  requireAdminRole,
  asyncHandler(async (req, res) => {
    const result = await query("DELETE FROM news WHERE id = ?", [req.params.id]);
    if (result.affectedRows === 0) {
      res.status(404).json({ error: "News item not found" });
      return;
    }

    res.status(204).send();
  })
);

// Jobs routes
app.get(
  "/api/jobs",
  adminQueryGuard,
  asyncHandler(async (req, res) => {
    const conditions = [];
    const values = [];
    const isAdmin = asBoolean(req.query.admin);

    if (!isAdmin) {
      conditions.push("status = 'active'");
    }

    if (req.query.category) {
      conditions.push("category = ?");
      values.push(String(req.query.category));
    }

    if (req.query.location) {
      conditions.push("location = ?");
      values.push(String(req.query.location));
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const rows = await query(`SELECT * FROM jobs ${whereClause} ORDER BY posted_date DESC`, values);
    res.json(rows);
  })
);

app.get(
  "/api/jobs/:id",
  asyncHandler(async (req, res) => {
    const row = await fetchOne("SELECT * FROM jobs WHERE id = ? LIMIT 1", [req.params.id]);
    if (!row) {
      res.status(404).json({ error: "Job not found" });
      return;
    }

    res.json(row);
  })
);

app.post(
  "/api/jobs",
  authRequired,
  requireAdminRole,
  asyncHandler(async (req, res) => {
    const id = req.body.id || randomUUID();
    const payload = {
      id,
      ...pickFields(req.body, [
        "title",
        "company",
        "salary_range",
        "location",
        "category",
        "employment_type",
        "apply_link",
        "description",
        "posted_date",
        "image_url",
        "video_url",
        "status",
      ]),
    };

    const { columns, placeholders, values } = buildInsertStatement(payload);
    await query(`INSERT INTO jobs (${columns}) VALUES (${placeholders})`, values);
    const created = await fetchOne("SELECT * FROM jobs WHERE id = ? LIMIT 1", [id]);
    res.status(201).json(created);
  })
);

app.put(
  "/api/jobs/:id",
  authRequired,
  requireAdminRole,
  asyncHandler(async (req, res) => {
    const updates = pickFields(req.body, [
      "title",
      "company",
      "salary_range",
      "location",
      "category",
      "employment_type",
      "apply_link",
      "description",
      "posted_date",
      "image_url",
      "video_url",
      "status",
    ]);

    const { clause, values } = buildSetStatement(updates);
    if (!clause) {
      const existing = await fetchOne("SELECT * FROM jobs WHERE id = ? LIMIT 1", [req.params.id]);
      if (!existing) {
        res.status(404).json({ error: "Job not found" });
        return;
      }

      res.json(existing);
      return;
    }

    const result = await query(`UPDATE jobs SET ${clause} WHERE id = ?`, [...values, req.params.id]);
    if (result.affectedRows === 0) {
      res.status(404).json({ error: "Job not found" });
      return;
    }

    const updated = await fetchOne("SELECT * FROM jobs WHERE id = ? LIMIT 1", [req.params.id]);
    res.json(updated);
  })
);

app.delete(
  "/api/jobs/:id",
  authRequired,
  requireAdminRole,
  asyncHandler(async (req, res) => {
    const result = await query("DELETE FROM jobs WHERE id = ?", [req.params.id]);
    if (result.affectedRows === 0) {
      res.status(404).json({ error: "Job not found" });
      return;
    }

    res.status(204).send();
  })
);

// Learning routes
app.get(
  "/api/learning",
  adminQueryGuard,
  asyncHandler(async (req, res) => {
    const conditions = [];
    const values = [];
    const isAdmin = asBoolean(req.query.admin);

    if (!isAdmin) {
      conditions.push("status = 'published'");
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const rows = await query(`SELECT * FROM learning ${whereClause} ORDER BY created_at DESC`, values);
    res.json(rows);
  })
);

app.get(
  "/api/learning/:id",
  asyncHandler(async (req, res) => {
    const row = await fetchOne("SELECT * FROM learning WHERE id = ? LIMIT 1", [req.params.id]);
    if (!row) {
      res.status(404).json({ error: "Learning item not found" });
      return;
    }

    res.json(row);
  })
);

app.post(
  "/api/learning",
  authRequired,
  requireAdminRole,
  asyncHandler(async (req, res) => {
    const id = req.body.id || randomUUID();
    const payload = {
      id,
      ...pickFields(req.body, [
        "title",
        "description",
        "category",
        "difficulty_level",
        "duration",
        "image_url",
        "video_url",
        "resource_url",
        "instructor",
        "status",
      ]),
    };

    const { columns, placeholders, values } = buildInsertStatement(payload);
    await query(`INSERT INTO learning (${columns}) VALUES (${placeholders})`, values);
    const created = await fetchOne("SELECT * FROM learning WHERE id = ? LIMIT 1", [id]);
    res.status(201).json(created);
  })
);

app.put(
  "/api/learning/:id",
  authRequired,
  requireAdminRole,
  asyncHandler(async (req, res) => {
    const updates = pickFields(req.body, [
      "title",
      "description",
      "category",
      "difficulty_level",
      "duration",
      "image_url",
      "video_url",
      "resource_url",
      "instructor",
      "status",
    ]);

    const { clause, values } = buildSetStatement(updates);
    if (!clause) {
      const existing = await fetchOne("SELECT * FROM learning WHERE id = ? LIMIT 1", [req.params.id]);
      if (!existing) {
        res.status(404).json({ error: "Learning item not found" });
        return;
      }

      res.json(existing);
      return;
    }

    const result = await query(`UPDATE learning SET ${clause} WHERE id = ?`, [...values, req.params.id]);
    if (result.affectedRows === 0) {
      res.status(404).json({ error: "Learning item not found" });
      return;
    }

    const updated = await fetchOne("SELECT * FROM learning WHERE id = ? LIMIT 1", [req.params.id]);
    res.json(updated);
  })
);

app.delete(
  "/api/learning/:id",
  authRequired,
  requireAdminRole,
  asyncHandler(async (req, res) => {
    const result = await query("DELETE FROM learning WHERE id = ?", [req.params.id]);
    if (result.affectedRows === 0) {
      res.status(404).json({ error: "Learning item not found" });
      return;
    }

    res.status(204).send();
  })
);

// Affiliate links routes
app.get(
  "/api/affiliate-links",
  adminQueryGuard,
  asyncHandler(async (req, res) => {
    const conditions = [];
    const values = [];
    const isAdmin = asBoolean(req.query.admin);

    if (!isAdmin) {
      conditions.push("status = 'active'");
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const rows = await query(`SELECT * FROM affiliate_links ${whereClause} ORDER BY created_at DESC`, values);
    res.json(rows.map(parseAffiliateRow));
  })
);

app.post(
  "/api/affiliate-links",
  authRequired,
  requireAdminRole,
  asyncHandler(async (req, res) => {
    const id = req.body.id || randomUUID();
    const payload = pickFields(req.body, [
      "title",
      "type",
      "image_url",
      "target_url",
      "status",
      "show_on_pages",
    ]);

    if (hasOwn(payload, "show_on_pages")) {
      payload.show_on_pages = JSON.stringify(asArray(payload.show_on_pages));
    }

    const insertData = { id, ...payload };
    const { columns, placeholders, values } = buildInsertStatement(insertData);
    await query(`INSERT INTO affiliate_links (${columns}) VALUES (${placeholders})`, values);

    const created = await fetchOne("SELECT * FROM affiliate_links WHERE id = ? LIMIT 1", [id]);
    res.status(201).json(parseAffiliateRow(created));
  })
);

app.put(
  "/api/affiliate-links/:id",
  authRequired,
  requireAdminRole,
  asyncHandler(async (req, res) => {
    const updates = pickFields(req.body, [
      "title",
      "type",
      "image_url",
      "target_url",
      "status",
      "show_on_pages",
    ]);

    if (hasOwn(updates, "show_on_pages")) {
      updates.show_on_pages = JSON.stringify(asArray(updates.show_on_pages));
    }

    const { clause, values } = buildSetStatement(updates);
    if (!clause) {
      const existing = await fetchOne("SELECT * FROM affiliate_links WHERE id = ? LIMIT 1", [req.params.id]);
      if (!existing) {
        res.status(404).json({ error: "Affiliate link not found" });
        return;
      }

      res.json(parseAffiliateRow(existing));
      return;
    }

    const result = await query(`UPDATE affiliate_links SET ${clause} WHERE id = ?`, [...values, req.params.id]);
    if (result.affectedRows === 0) {
      res.status(404).json({ error: "Affiliate link not found" });
      return;
    }

    const updated = await fetchOne("SELECT * FROM affiliate_links WHERE id = ? LIMIT 1", [req.params.id]);
    res.json(parseAffiliateRow(updated));
  })
);

app.delete(
  "/api/affiliate-links/:id",
  authRequired,
  requireAdminRole,
  asyncHandler(async (req, res) => {
    const result = await query("DELETE FROM affiliate_links WHERE id = ?", [req.params.id]);
    if (result.affectedRows === 0) {
      res.status(404).json({ error: "Affiliate link not found" });
      return;
    }

    res.status(204).send();
  })
);

// Market ticker routes
app.get(
  "/api/market-tickers",
  asyncHandler(async (_req, res) => {
    const rows = await query("SELECT * FROM market_tickers ORDER BY created_at ASC");
    res.json(rows);
  })
);

app.post(
  "/api/market-tickers",
  authRequired,
  requireAdminRole,
  asyncHandler(async (req, res) => {
    const id = req.body.id || randomUUID();
    const payload = {
      id,
      ...pickFields(req.body, ["symbol", "name", "price", "change", "change_percent", "last_updated"]),
    };

    const { columns, placeholders, values } = buildInsertStatement(payload);
    await query(`INSERT INTO market_tickers (${columns}) VALUES (${placeholders})`, values);

    const created = await fetchOne("SELECT * FROM market_tickers WHERE id = ? LIMIT 1", [id]);
    res.status(201).json(created);
  })
);

app.put(
  "/api/market-tickers/:id",
  authRequired,
  requireAdminRole,
  asyncHandler(async (req, res) => {
    const updates = pickFields(req.body, ["symbol", "name", "price", "change", "change_percent", "last_updated"]);
    const { clause, values } = buildSetStatement(updates);
    if (!clause) {
      const existing = await fetchOne("SELECT * FROM market_tickers WHERE id = ? LIMIT 1", [req.params.id]);
      if (!existing) {
        res.status(404).json({ error: "Market ticker not found" });
        return;
      }

      res.json(existing);
      return;
    }

    const result = await query(`UPDATE market_tickers SET ${clause} WHERE id = ?`, [...values, req.params.id]);
    if (result.affectedRows === 0) {
      res.status(404).json({ error: "Market ticker not found" });
      return;
    }

    const updated = await fetchOne("SELECT * FROM market_tickers WHERE id = ? LIMIT 1", [req.params.id]);
    res.json(updated);
  })
);

app.delete(
  "/api/market-tickers/:id",
  authRequired,
  requireAdminRole,
  asyncHandler(async (req, res) => {
    const result = await query("DELETE FROM market_tickers WHERE id = ?", [req.params.id]);
    if (result.affectedRows === 0) {
      res.status(404).json({ error: "Market ticker not found" });
      return;
    }

    res.status(204).send();
  })
);

// Mock ticker routes
app.get(
  "/api/mock-ticker-data",
  asyncHandler(async (_req, res) => {
    const rows = await query("SELECT * FROM mock_ticker_data ORDER BY created_at ASC");
    res.json(rows);
  })
);

app.put(
  "/api/mock-ticker-data/replace",
  authRequired,
  requireAdminRole,
  asyncHandler(async (req, res) => {
    const items = Array.isArray(req.body?.tickers) ? req.body.tickers : [];

    await withTransaction(async (connection) => {
      await connection.execute("DELETE FROM mock_ticker_data");

      for (const item of items) {
        const row = {
          id: item.id || randomUUID(),
          symbol: item.symbol,
          name: item.name,
          price: item.price,
          change: item.change,
          change_percent: item.change_percent,
          last_updated: item.last_updated,
        };

        await connection.execute(
          `INSERT INTO mock_ticker_data (id, symbol, name, price, \`change\`, change_percent, last_updated)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [row.id, row.symbol, row.name, row.price, row.change, row.change_percent, row.last_updated]
        );
      }
    });

    const rows = await query("SELECT * FROM mock_ticker_data ORDER BY created_at ASC");
    res.json(rows);
  })
);

app.post(
  "/api/mock-ticker-data",
  authRequired,
  requireAdminRole,
  asyncHandler(async (req, res) => {
    const id = req.body.id || randomUUID();
    const payload = {
      id,
      ...pickFields(req.body, ["symbol", "name", "price", "change", "change_percent", "last_updated"]),
    };

    const { columns, placeholders, values } = buildInsertStatement(payload);
    await query(`INSERT INTO mock_ticker_data (${columns}) VALUES (${placeholders})`, values);

    const created = await fetchOne("SELECT * FROM mock_ticker_data WHERE id = ? LIMIT 1", [id]);
    res.status(201).json(created);
  })
);

app.put(
  "/api/mock-ticker-data/:id",
  authRequired,
  requireAdminRole,
  asyncHandler(async (req, res) => {
    const updates = pickFields(req.body, ["symbol", "name", "price", "change", "change_percent", "last_updated"]);
    const { clause, values } = buildSetStatement(updates);
    if (!clause) {
      const existing = await fetchOne("SELECT * FROM mock_ticker_data WHERE id = ? LIMIT 1", [req.params.id]);
      if (!existing) {
        res.status(404).json({ error: "Mock ticker not found" });
        return;
      }

      res.json(existing);
      return;
    }

    const result = await query(`UPDATE mock_ticker_data SET ${clause} WHERE id = ?`, [...values, req.params.id]);
    if (result.affectedRows === 0) {
      res.status(404).json({ error: "Mock ticker not found" });
      return;
    }

    const updated = await fetchOne("SELECT * FROM mock_ticker_data WHERE id = ? LIMIT 1", [req.params.id]);
    res.json(updated);
  })
);

app.delete(
  "/api/mock-ticker-data/:id",
  authRequired,
  requireAdminRole,
  asyncHandler(async (req, res) => {
    const result = await query("DELETE FROM mock_ticker_data WHERE id = ?", [req.params.id]);
    if (result.affectedRows === 0) {
      res.status(404).json({ error: "Mock ticker not found" });
      return;
    }

    res.status(204).send();
  })
);

// Referrals routes
app.post(
  "/api/rpc/generate_referral_code",
  authRequired,
  asyncHandler(async (_req, res) => {
    const code = await generateReferralCode();
    res.json({ code });
  })
);

app.get(
  "/api/referrals",
  authRequired,
  requireAdminRole,
  asyncHandler(async (_req, res) => {
    const rows = await query("SELECT * FROM referrals ORDER BY created_at DESC");
    res.json(rows);
  })
);

app.get(
  "/api/referrals/user/:userId",
  authRequired,
  asyncHandler(async (req, res) => {
    assertSelfOrAdmin(req, req.params.userId);
    const row = await fetchOne("SELECT * FROM referrals WHERE user_id = ? LIMIT 1", [req.params.userId]);
    res.json(row);
  })
);

app.get(
  "/api/referrals/code/:code",
  asyncHandler(async (req, res) => {
    const row = await fetchOne("SELECT * FROM referrals WHERE referral_code = ? LIMIT 1", [req.params.code]);
    if (!row) {
      res.status(404).json({ error: "Referral code not found" });
      return;
    }

    res.json(row);
  })
);

app.post(
  "/api/referrals",
  authRequired,
  asyncHandler(async (req, res) => {
    if (!req.body.user_id) {
      res.status(400).json({ error: "user_id is required" });
      return;
    }

    if (!hasAdminRole(req.auth?.role) && req.auth.userId !== req.body.user_id) {
      res.status(403).json({ error: "Access denied" });
      return;
    }

    const existingForUser = await fetchOne("SELECT * FROM referrals WHERE user_id = ? LIMIT 1", [req.body.user_id]);
    if (existingForUser) {
      res.json(existingForUser);
      return;
    }

    const id = req.body.id || randomUUID();
    const referralCode = req.body.referral_code || (await generateReferralCode());

    const payload = {
      id,
      user_id: req.body.user_id,
      referral_code: referralCode,
      earnings: req.body.earnings ?? 0,
      joined_users: req.body.joined_users ?? 0,
    };

    const { columns, placeholders, values } = buildInsertStatement(payload);
    await query(`INSERT INTO referrals (${columns}) VALUES (${placeholders})`, values);

    const created = await fetchOne("SELECT * FROM referrals WHERE id = ? LIMIT 1", [id]);
    res.status(201).json(created);
  })
);

app.put(
  "/api/referrals/:id",
  authRequired,
  requireAdminRole,
  asyncHandler(async (req, res) => {
    const updates = pickFields(req.body, ["user_id", "referral_code", "earnings", "joined_users"]);
    const { clause, values } = buildSetStatement(updates);
    if (!clause) {
      const existing = await fetchOne("SELECT * FROM referrals WHERE id = ? LIMIT 1", [req.params.id]);
      if (!existing) {
        res.status(404).json({ error: "Referral not found" });
        return;
      }

      res.json(existing);
      return;
    }

    const result = await query(`UPDATE referrals SET ${clause} WHERE id = ?`, [...values, req.params.id]);
    if (result.affectedRows === 0) {
      res.status(404).json({ error: "Referral not found" });
      return;
    }

    const updated = await fetchOne("SELECT * FROM referrals WHERE id = ? LIMIT 1", [req.params.id]);
    res.json(updated);
  })
);

// Dashboard stats routes
app.get(
  "/api/dashboard-stats",
  asyncHandler(async (_req, res) => {
    const stats = await ensureDashboardStats();
    res.json(stats);
  })
);

app.put(
  "/api/dashboard-stats/:id",
  authRequired,
  requireAdminRole,
  asyncHandler(async (req, res) => {
    const updates = pickFields(req.body, [
      "total_ipos",
      "active_ipos",
      "total_news",
      "total_jobs",
      "total_referrals",
      "total_earnings",
      "last_updated",
    ]);

    const { clause, values } = buildSetStatement(updates);
    if (!clause) {
      const existing = await fetchOne("SELECT * FROM dashboard_stats WHERE id = ? LIMIT 1", [req.params.id]);
      if (!existing) {
        res.status(404).json({ error: "Dashboard stats not found" });
        return;
      }

      res.json(existing);
      return;
    }

    const result = await query(`UPDATE dashboard_stats SET ${clause} WHERE id = ?`, [...values, req.params.id]);
    if (result.affectedRows === 0) {
      res.status(404).json({ error: "Dashboard stats not found" });
      return;
    }

    const updated = await fetchOne("SELECT * FROM dashboard_stats WHERE id = ? LIMIT 1", [req.params.id]);
    res.json(updated);
  })
);

// User profile routes
app.get(
  "/api/user-profiles",
  authRequired,
  requireAdminRole,
  asyncHandler(async (_req, res) => {
    const rows = await query("SELECT * FROM user_profiles ORDER BY created_at DESC");
    res.json(rows);
  })
);

app.get(
  "/api/user-profiles/user/:userId",
  authRequired,
  asyncHandler(async (req, res) => {
    assertSelfOrAdmin(req, req.params.userId);
    const row = await fetchOne("SELECT * FROM user_profiles WHERE user_id = ? LIMIT 1", [req.params.userId]);
    res.json(row);
  })
);

app.post(
  "/api/user-profiles",
  authRequired,
  asyncHandler(async (req, res) => {
    if (!req.body.user_id) {
      res.status(400).json({ error: "user_id is required" });
      return;
    }

    if (!hasAdminRole(req.auth?.role) && req.auth.userId !== req.body.user_id) {
      res.status(403).json({ error: "Access denied" });
      return;
    }

    if (!hasAdminRole(req.auth?.role) && hasOwn(req.body, "role") && req.body.role !== "user") {
      res.status(403).json({ error: "Only admins can assign profile roles" });
      return;
    }

    const existing = await fetchOne("SELECT * FROM user_profiles WHERE user_id = ? LIMIT 1", [req.body.user_id]);
    if (existing) {
      res.json(existing);
      return;
    }

    const id = req.body.id || randomUUID();
    const payload = {
      id,
      ...pickFields(req.body, ["user_id", "role", "full_name", "avatar_url"]),
    };

    const { columns, placeholders, values } = buildInsertStatement(payload);
    await query(`INSERT INTO user_profiles (${columns}) VALUES (${placeholders})`, values);

    const created = await fetchOne("SELECT * FROM user_profiles WHERE id = ? LIMIT 1", [id]);
    res.status(201).json(created);
  })
);

app.put(
  "/api/user-profiles/user/:userId",
  authRequired,
  asyncHandler(async (req, res) => {
    assertSelfOrAdmin(req, req.params.userId);

    if (!hasAdminRole(req.auth?.role) && hasOwn(req.body, "role")) {
      res.status(403).json({ error: "Only admins can update profile roles" });
      return;
    }

    const allowedFields = hasAdminRole(req.auth?.role)
      ? ["role", "full_name", "avatar_url"]
      : ["full_name", "avatar_url"];
    const updates = pickFields(req.body, allowedFields);
    const { clause, values } = buildSetStatement(updates);
    if (!clause) {
      const existing = await fetchOne("SELECT * FROM user_profiles WHERE user_id = ? LIMIT 1", [req.params.userId]);
      if (!existing) {
        res.status(404).json({ error: "User profile not found" });
        return;
      }

      res.json(existing);
      return;
    }

    const result = await query(`UPDATE user_profiles SET ${clause} WHERE user_id = ?`, [...values, req.params.userId]);
    if (result.affectedRows === 0) {
      res.status(404).json({ error: "User profile not found" });
      return;
    }

    const updated = await fetchOne("SELECT * FROM user_profiles WHERE user_id = ? LIMIT 1", [req.params.userId]);
    res.json(updated);
  })
);

// Auth routes
app.post(
  "/api/auth/signin",
  asyncHandler(async (req, res) => {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (!email || !password) {
      res.status(400).json({ error: "Email and password are required" });
      return;
    }

    const existing = await getUserWithProfileByEmail(email);
    if (!existing) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    const isValid = await bcrypt.compare(password, existing.password_hash);
    if (!isValid) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    if (!existing.profile_id) {
      await ensureUserProfile(existing.id);
    }

    const fullUser = await getUserWithProfileById(existing.id);
    res.json(toAuthResponse(fullUser));
  })
);

app.post(
  "/api/auth/signup",
  asyncHandler(async (req, res) => {
    if (!enablePublicSignup) {
      res.status(403).json({ error: "Public signup is disabled" });
      return;
    }

    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const fullName = req.body.full_name ?? req.body.fullName ?? null;

    if (!email || !password) {
      res.status(400).json({ error: "Email and password are required" });
      return;
    }

    if (password.length < 6) {
      res.status(400).json({ error: "Password must be at least 6 characters" });
      return;
    }

    const existing = await getUserWithProfileByEmail(email);
    if (existing) {
      res.status(409).json({ error: "Email already exists" });
      return;
    }

    const userId = randomUUID();
    const passwordHash = await bcrypt.hash(password, 10);

    await withTransaction(async (connection) => {
      await connection.execute(
        `INSERT INTO users (id, email, password_hash)
         VALUES (?, ?, ?)`,
        [userId, email, passwordHash]
      );

      await connection.execute(
        `INSERT INTO user_profiles (id, user_id, role, full_name, avatar_url)
         VALUES (?, ?, 'user', ?, NULL)`,
        [randomUUID(), userId, fullName]
      );
    });

    const fullUser = await getUserWithProfileById(userId);
    res.status(201).json(toAuthResponse(fullUser));
  })
);

app.post(
  "/api/auth/signout",
  asyncHandler(async (_req, res) => {
    res.status(204).send();
  })
);

app.get(
  "/api/auth/me",
  authRequired,
  asyncHandler(async (req, res) => {
    const user = await getUserWithProfileById(req.auth.userId);
    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    res.json(toAuthResponse(user));
  })
);

app.post(
  "/api/auth/reset-password",
  asyncHandler(async (_req, res) => {
    res.json({ message: "Password reset endpoint is available for integration." });
  })
);

app.put(
  "/api/auth/metadata",
  authRequired,
  asyncHandler(async (req, res) => {
    const updates = pickFields(req.body, ["full_name", "avatar_url"]);
    const { clause, values } = buildSetStatement(updates);

    if (!clause) {
      const current = await fetchOne("SELECT * FROM user_profiles WHERE user_id = ? LIMIT 1", [req.auth.userId]);
      res.json(current);
      return;
    }

    const result = await query(`UPDATE user_profiles SET ${clause} WHERE user_id = ?`, [...values, req.auth.userId]);

    if (result.affectedRows === 0) {
      await query(
        `INSERT INTO user_profiles (id, user_id, role, full_name, avatar_url)
         VALUES (?, ?, 'user', ?, ?)`,
        [randomUUID(), req.auth.userId, updates.full_name ?? null, updates.avatar_url ?? null]
      );
    }

    const profile = await fetchOne("SELECT * FROM user_profiles WHERE user_id = ? LIMIT 1", [req.auth.userId]);
    res.json(profile);
  })
);

// Upload routes
app.post(
  "/api/uploads/image",
  authRequired,
  requireAdminRole,
  imageUpload.single("file"),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      res.status(400).json({ error: "No file received" });
      return;
    }

    const relativePath = `images/${req.file.filename}`;
    const publicPath = `/uploads/${relativePath}`;

    res.status(201).json({
      url: publicPath,
      path: relativePath,
      filename: req.file.filename,
      size: req.file.size,
      contentType: req.file.mimetype,
    });
  })
);

app.get(
  "/api/uploads/list",
  authRequired,
  requireAdminRole,
  asyncHandler(async (req, res) => {
    const rawFolder = String(req.query.folder || "images");
    const folder = rawFolder === "." ? "images" : sanitizeRelativePath(rawFolder);
    const directory = path.join(uploadsRoot, folder);

    if (!directory.startsWith(uploadsRoot)) {
      res.status(400).json({ error: "Invalid folder path" });
      return;
    }

    if (!fs.existsSync(directory)) {
      res.json([]);
      return;
    }

    const files = fs
      .readdirSync(directory, { withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => ({
        name: entry.name,
        path: `${folder}/${entry.name}`,
        url: `/uploads/${folder}/${entry.name}`,
      }));

    res.json(files);
  })
);

app.delete(
  "/api/uploads/image",
  authRequired,
  requireAdminRole,
  asyncHandler(async (req, res) => {
    const relativePath = resolveUploadPath({
      filePath: req.body?.path || req.query.path,
      url: req.body?.url || req.query.url,
    });

    const absolutePath = path.join(uploadsRoot, relativePath);
    if (!absolutePath.startsWith(uploadsRoot)) {
      res.status(400).json({ error: "Invalid file path" });
      return;
    }

    if (fs.existsSync(absolutePath)) {
      fs.unlinkSync(absolutePath);
    }

    res.status(204).send();
  })
);

if (serveFrontend) {
  app.use(
    express.static(frontendDistRoot, {
      maxAge: frontendStaticMaxAge,
      index: false,
    })
  );

  app.use((req, res, next) => {
    if (req.method !== "GET") {
      next();
      return;
    }

    if (req.path.startsWith("/api") || req.path.startsWith("/uploads")) {
      next();
      return;
    }

    res.sendFile(path.join(frontendDistRoot, "index.html"));
  });
}

app.use((req, res) => {
  res.status(404).json({
    error: "Endpoint not found",
    request_id: req.requestId,
  });
});

app.use((error, req, res, _next) => {
  let statusCode = error.status || 500;
  if (!error.status) {
    if (error?.type === "entity.parse.failed" || error instanceof SyntaxError) {
      statusCode = 400;
    } else if (error?.code === "LIMIT_FILE_SIZE") {
      statusCode = 413;
    } else if (error?.code === "ER_DUP_ENTRY") {
      statusCode = 409;
    } else if (error?.message === "CORS not allowed for this origin") {
      statusCode = 403;
    }
  }

  const isHandled = statusCode < 500;

  if (!isHandled) {
    // Keep server-side diagnostics out of client responses in production.
    console.error(
      JSON.stringify({
        level: "error",
        msg: "request_failed",
        request_id: req.requestId,
        method: req.method,
        path: req.originalUrl,
        status: statusCode,
        error: error?.message || "Unhandled server error",
      })
    );
  }

  res.status(statusCode).json({
    error: isProduction && !isHandled ? "Internal server error" : error.message,
    request_id: req.requestId,
  });
});

const server = app.listen(apiPort, () => {
  console.log(`MySQL API server running on port ${apiPort}`);
});

const shutdown = async (signal) => {
  if (isShuttingDown) {
    return;
  }

  isShuttingDown = true;
  console.log(`${signal} received. Starting graceful shutdown.`);

  server.close(async () => {
    try {
      await closePool();
    } catch (error) {
      console.error("Error closing database pool:", error);
    } finally {
      process.exit(0);
    }
  });

  setTimeout(() => {
    console.error("Graceful shutdown timed out. Forcing exit.");
    process.exit(1);
  }, 10000).unref();
};

process.on("SIGTERM", () => {
  shutdown("SIGTERM").catch((error) => {
    console.error("Shutdown failure:", error);
    process.exit(1);
  });
});

process.on("SIGINT", () => {
  shutdown("SIGINT").catch((error) => {
    console.error("Shutdown failure:", error);
    process.exit(1);
  });
});

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled promise rejection:", reason);
});

process.on("uncaughtException", (error) => {
  console.error("Uncaught exception:", error);
  shutdown("uncaughtException").catch(() => {
    process.exit(1);
  });
});
