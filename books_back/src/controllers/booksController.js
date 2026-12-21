const { ObjectId } = require("mongodb");
const { escapeRegex, serializeDocument } = require("../validators/bookValidator");

function getSortSpec(sortParam) {
  switch (sortParam) {
    case "rating":
      return { rating: -1, title: 1 };
    case "newest":
      return { year: -1, createdAt: -1, title: 1 };
    case "oldest":
      return { year: 1, title: 1 };
    case "price_asc":
      return { price: 1, title: 1 };
    case "price_desc":
      return { price: -1, title: 1 };
    case "featured":
      return { featured: -1, rating: -1, title: 1 };
    case "title":
    default:
      return { title: 1 };
  }
}

async function listCategories(req, res, next) {
  try {
    const db = req.app.locals.db;
    const rows = await db
      .collection("books")
      .aggregate([
        { $match: { active: { $ne: false } } },
        {
          $group: {
            _id: "$category",
            categoryEn: { $first: "$categoryEn" },
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1, _id: 1 } },
      ])
      .toArray();

    const details = rows.map((row) => ({
      category: row._id,
      categoryEn: row.categoryEn || row._id,
      count: row.count,
    }));

    res.json({
      categories: details.map((item) => item.category).sort((a, b) => a.localeCompare(b, "ar")),
      details,
    });
  } catch (error) {
    next(error);
  }
}

async function listBooks(req, res, next) {
  try {
    const db = req.app.locals.db;
    const filter = { active: { $ne: false } };

    const search = String(req.query.search || "").trim().slice(0, 100);
    const category = String(req.query.category || "").trim().slice(0, 80);
    const language = String(req.query.language || "").trim().toLowerCase();
    const featured = req.query.featured === "true";
    const sort = String(req.query.sort || "featured").trim();

    const page = Math.max(1, Number.parseInt(String(req.query.page || "1"), 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(String(req.query.limit || "50"), 10) || 50));
    const skip = (page - 1) * limit;

    if (search) {
      const safeSearch = new RegExp(escapeRegex(search), "i");
      filter.$or = [
        { title: safeSearch },
        { titleEn: safeSearch },
        { author: safeSearch },
        { authorEn: safeSearch },
        { category: safeSearch },
        { categoryEn: safeSearch },
        { isbn: safeSearch },
      ];
    }

    if (category) {
      filter.$and = filter.$and || [];
      filter.$and.push({
        $or: [{ category }, { categoryEn: category }],
      });
    }

    if (language === "ar" || language === "en") {
      filter.language = language;
    }

    if (featured) {
      filter.featured = true;
    }

    const collection = db.collection("books");
    const [total, books] = await Promise.all([
      collection.countDocuments(filter),
      collection
        .find(filter)
        .sort(getSortSpec(sort))
        .skip(skip)
        .limit(limit)
        .toArray(),
    ]);

    res.json({
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      books: books.map(serializeDocument),
    });
  } catch (error) {
    next(error);
  }
}

async function getBookById(req, res, next) {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid book id. / معرّف الكتاب غير صحيح." });
    }
    const book = await req.app.locals.db
      .collection("books")
      .findOne({ _id: new ObjectId(id), active: { $ne: false } });

    if (!book) {
      return res.status(404).json({ error: "Book not found. / الكتاب غير موجود." });
    }
    return res.json({ book: serializeDocument(book) });
  } catch (error) {
    return next(error);
  }
}

module.exports = { listCategories, listBooks, getBookById };
