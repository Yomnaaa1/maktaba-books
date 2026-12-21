function apiNotFound(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

function errorHandler(error, _req, res, _next) {
  console.error("[server error]", error.message);
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON payload." });
  }
  return res.status(500).json({
    error: "Something went wrong on the server. Please check the database connection and try again.",
  });
}

module.exports = { apiNotFound, errorHandler };
