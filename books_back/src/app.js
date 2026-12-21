const path = require("node:path");
const express = require("express");
const { config } = require("./config/env");
const apiRoutes = require("./routes");
const { apiNotFound, errorHandler } = require("./middleware/errorHandler");

function createApp() {
  const app = express();

  app.disable("x-powered-by");
  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    next();
  });

  app.use(express.json({ limit: "32kb" }));

  app.use("/api", apiRoutes);
  app.use("/api", apiNotFound);

  app.use(express.static(config.frontendPath));
  app.use((req, res, next) => {
    if (req.method !== "GET" || req.path.startsWith("/api/")) return next();
    res.sendFile(path.join(config.frontendPath, "index.html"), (error) => {
      if (error) next(error);
    });
  });

  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
