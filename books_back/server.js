const { config } = require("./src/config/env");
const { connectDatabase } = require("./src/config/db");
const { createApp } = require("./src/app");
const { startEmailWorker, stopEmailWorker } = require("./src/services/emailQueue");

async function start() {
  const app = createApp();
  const { client, db } = await connectDatabase();

  app.locals.mongoClient = client;
  app.locals.db = db;

  startEmailWorker(db);

  const server = app.listen(config.port, () => {
    console.log(`Books API running on http://localhost:${config.port}`);
  });

  const shutdown = async () => {
    stopEmailWorker();
    server.close();
    await client.close().catch(() => {});
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

start().catch((error) => {
  console.error("[startup error]", error.message);
  process.exitCode = 1;
});
