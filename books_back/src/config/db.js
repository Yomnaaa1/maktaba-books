const { MongoClient } = require("mongodb");
const { config } = require("./env");

async function connectDatabase() {
  if (!config.mongoUri) {
    throw new Error(
      "Missing MONGODB_URI: copy .env.example to .env and add your MongoDB connection string.",
    );
  }

  const client = new MongoClient(config.mongoUri, {
    serverSelectionTimeoutMS: 10000,
  });

  await client.connect();
  const db = client.db(config.databaseName);

  await Promise.all([
    db.collection("books").createIndex({ legacyId: 1 }, { unique: true, sparse: true }),
    db.collection("books").createIndex({ category: 1, title: 1 }),
    db.collection("books").createIndex({ active: 1, featured: -1, rating: -1 }),
    db.collection("books").createIndex({ language: 1 }),
    db.collection("reservations").createIndex({ createdAt: -1 }),
    db.collection("reservations").createIndex({ status: 1, createdAt: -1 }),
    db.collection("reservations").createIndex({ "paymobDetails.gatewayOrderId": 1 }, { sparse: true }),
    db.collection("email_jobs").createIndex({ dedupeKey: 1 }, { unique: true }),
    db.collection("email_jobs").createIndex({ status: 1, nextAttemptAt: 1 }),
  ]);

  return { client, db };
}

module.exports = { connectDatabase };
