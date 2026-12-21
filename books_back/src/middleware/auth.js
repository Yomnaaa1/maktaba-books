const { createHash, createHmac, timingSafeEqual } = require("node:crypto");
const { config } = require("../config/env");

function hashSecret(value) {
  return createHash("sha256").update(String(value)).digest();
}

function createSessionToken(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = createHmac("sha256", config.adminSessionSecret)
    .update(body)
    .digest("base64url");
  return `${body}.${signature}`;
}

function parseCookies(header = "") {
  return header
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean)
    .reduce((acc, part) => {
      const idx = part.indexOf("=");
      if (idx > -1) {
        acc[part.slice(0, idx).trim()] = part.slice(idx + 1).trim();
      }
      return acc;
    }, {});
}

function hasAdminSession(req) {
  if (!config.adminSessionSecret) return false;
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies[config.sessionCookieName];
  if (!token) return false;

  const [body, signature] = token.split(".");
  if (!body || !signature) return false;

  const expected = createHmac("sha256", config.adminSessionSecret)
    .update(body)
    .digest();

  let received;
  try {
    received = Buffer.from(signature, "base64url");
  } catch {
    return false;
  }

  if (received.length !== expected.length || !timingSafeEqual(received, expected)) {
    return false;
  }

  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    return Boolean(payload && typeof payload.expiresAt === "number" && payload.expiresAt > Date.now());
  } catch {
    return false;
  }
}

function verifyAdminPassword(password) {
  if (!config.adminPassword || !config.adminSessionSecret) return false;
  return timingSafeEqual(hashSecret(password || ""), hashSecret(config.adminPassword));
}

function setAdminSessionCookie(res) {
  const token = createSessionToken({
    role: "admin",
    expiresAt: Date.now() + config.sessionDurationMs,
  });
  const maxAge = Math.floor(config.sessionDurationMs / 1000);
  const secure = config.isProduction ? "; Secure" : "";
  res.setHeader(
    "Set-Cookie",
    `${config.sessionCookieName}=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}${secure}`,
  );
}

function clearAdminSessionCookie(res) {
  res.setHeader(
    "Set-Cookie",
    `${config.sessionCookieName}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0`,
  );
}

function requireAdmin(req, res, next) {
  if (!hasAdminSession(req)) {
    return res.status(401).json({
      error: "Admin authentication required. / يرجى تسجيل دخول الإدارة أولًا.",
    });
  }
  return next();
}

module.exports = {
  hasAdminSession,
  verifyAdminPassword,
  setAdminSessionCookie,
  clearAdminSessionCookie,
  requireAdmin,
};
