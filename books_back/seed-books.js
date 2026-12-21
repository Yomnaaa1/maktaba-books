const fs = require("node:fs");
const path = require("node:path");
const { connectDatabase } = require("./src/config/db");

async function seed() {
  const filePath = path.join(__dirname, "data", "books.json");
  const books = JSON.parse(fs.readFileSync(filePath, "utf8"));
  const { client, db } = await connectDatabase();

  try {
    const now = new Date();
    const operations = books.map(({ legacyId, ...book }) => ({
      updateOne: {
        filter: { legacyId },
        update: {
          $set: { ...book, legacyId, active: book.active !== false, updatedAt: now },
          $setOnInsert: { createdAt: now },
        },
        upsert: true,
      },
    }));

    const result = await db.collection("books").bulkWrite(operations, { ordered: false });
    console.log(
      `Seeded ${books.length} books (${result.upsertedCount} inserted, ${result.modifiedCount} updated).`,
    );
  } finally {
    await client.close();
  }
}

seed().catch((error) => {
  console.error("[seed error]", error.message);
  process.exitCode = 1;
});
