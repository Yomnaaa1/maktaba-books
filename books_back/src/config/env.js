const path = require("node:path");
require("dotenv").config({ path: path.resolve(__dirname, "..", "..", ".env") });

const config = {
  port: Number(process.env.PORT || 3000),
  nodeEnv: process.env.NODE_ENV || "development",
  isProduction: process.env.NODE_ENV === "production",
  frontendUrl: (process.env.FRONTEND_URL || "http://localhost:3000").replace(/\/$/, ""),
  mongoUri: process.env.MONGODB_URI || "",
  databaseName: process.env.MONGODB_DB || "books_store",
  adminPassword: process.env.ADMIN_PASSWORD || "",
  adminSessionSecret: process.env.ADMIN_SESSION_SECRET || "",
  sessionCookieName: "books_admin",
  sessionDurationMs: 8 * 60 * 60 * 1000,
  frontendPath: path.resolve(
    __dirname,
    "..",
    "..",
    "..",
    "books_front",
    "dist",
    "books-front",
    "browser",
  ),
  paymob: {
    apiBaseUrl: (process.env.PAYMOB_API_BASE_URL || "https://accept.paymob.com").replace(/\/$/, ""),
    checkoutBaseUrl: (
      process.env.PAYMOB_CHECKOUT_BASE_URL || "https://eg.checkout.paymob.com"
    ).replace(/\/$/, ""),
    secretKey: process.env.PAYMOB_SECRET_KEY || "",
    publicKey: process.env.PAYMOB_PUBLIC_KEY || "",
    cardIntegrationId: Number(process.env.PAYMOB_CARD_INTEGRATION_ID || 0),
    hmacSecret: process.env.PAYMOB_HMAC_SECRET || "",
    defaultEmail: process.env.PAYMOB_DEFAULT_EMAIL || "customer@example.com",
    notificationUrl: process.env.PAYMOB_NOTIFICATION_URL || "",
  },
  email: {
    host: process.env.EMAIL_HOST || "",
    port: Number(process.env.EMAIL_PORT || 1025),
    secure: String(process.env.EMAIL_SECURE || "").toLowerCase() === "true",
    from: process.env.EMAIL_FROM || '"Books Library" <no-reply@books-library.local>',
    user: process.env.EMAIL_USER || "",
    password: process.env.EMAIL_PASSWORD || "",
  },
};

function isPaymobConfigured() {
  return Boolean(
    config.paymob.secretKey &&
      config.paymob.publicKey &&
      Number.isInteger(config.paymob.cardIntegrationId) &&
      config.paymob.cardIntegrationId > 0,
  );
}

function isEmailConfigured() {
  return Boolean(config.email.host);
}

module.exports = { config, isPaymobConfigured, isEmailConfigured };
