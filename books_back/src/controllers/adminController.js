const { ObjectId } = require("mongodb");
const { config } = require("../config/env");
const {
  hasAdminSession,
  verifyAdminPassword,
  setAdminSessionCookie,
  clearAdminSessionCookie,
} = require("../middleware/auth");
const { escapeRegex, normalizeBook, serializeDocument } = require("../validators/bookValidator");
const { RESERVATION_STATUSES } = require("../validators/reservationValidator");
const { enqueueReservationStatusEmail } = require("../services/emailQueue");

function login(req, res) {
  if (!config.adminPassword || !config.adminSessionSecret) {
    return res.status(503).json({
      error: "Admin password configuration is missing in .env. / إعداد كلمة مرور الإدارة ناقص.",
    });
  }
  if (!verifyAdminPassword(req.body?.password)) {
    return res.status(401).json({
      error: "Incorrect password. / كلمة المرور غير صحيحة.",
    });
  }
  setAdminSessionCookie(res);
  return res.json({ ok: true });
}

function getSession(req, res) {
  return res.json({ authenticated: hasAdminSession(req) });
}

function logout(_req, res) {
  clearAdminSessionCookie(res);
  return res.json({ ok: true });
}

async function getStats(req, res, next) {
  try {
    const db = req.app.locals.db;
    const [
      totalBooks,
      activeBooks,
      hiddenBooks,
      featuredBooks,
      categories,
      totalReservations,
      newReservations,
      confirmedReservations,
      fulfilledReservations,
      cancelledReservations,
      paidReservations,
    ] = await Promise.all([
      db.collection("books").countDocuments({}),
      db.collection("books").countDocuments({ active: { $ne: false } }),
      db.collection("books").countDocuments({ active: false }),
      db.collection("books").countDocuments({ featured: true, active: { $ne: false } }),
      db.collection("books").distinct("category", { active: { $ne: false } }),
      db.collection("reservations").countDocuments({}),
      db.collection("reservations").countDocuments({ status: "new" }),
      db.collection("reservations").countDocuments({ status: "confirmed" }),
      db.collection("reservations").countDocuments({ status: "fulfilled" }),
      db.collection("reservations").countDocuments({ status: "cancelled" }),
      db.collection("reservations").countDocuments({ paymentStatus: "paid" }),
    ]);

    return res.json({
      stats: {
        totalBooks,
        activeBooks,
        hiddenBooks,
        featuredBooks,
        categoriesCount: categories.length,
        totalReservations,
        newReservations,
        confirmedReservations,
        fulfilledReservations,
        cancelledReservations,
        paidReservations,
      },
    });
  } catch (error) {
    return next(error);
  }
}

async function listAdminBooks(req, res, next) {
  try {
    const filter = {};
    const search = String(req.query.search || "").trim().slice(0, 100);
    const category = String(req.query.category || "").trim().slice(0, 80);
    const status = String(req.query.status || "").trim();

    if (search) {
      const safeSearch = new RegExp(escapeRegex(search), "i");
      filter.$or = [
        { title: safeSearch },
        { titleEn: safeSearch },
        { author: safeSearch },
        { authorEn: safeSearch },
        { category: safeSearch },
      ];
    }
    if (category) filter.category = category;
    if (status === "active") filter.active = { $ne: false };
    if (status === "hidden") filter.active = false;

    const books = await req.app.locals.db
      .collection("books")
      .find(filter)
      .sort({ updatedAt: -1, title: 1 })
      .limit(500)
      .toArray();

    return res.json({ books: books.map(serializeDocument) });
  } catch (error) {
    return next(error);
  }
}

async function createBook(req, res, next) {
  try {
    const result = normalizeBook(req.body);
    if (result.error) return res.status(400).json({ error: result.error });

    const book = {
      ...result.book,
      active: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const inserted = await req.app.locals.db.collection("books").insertOne(book);
    return res.status(201).json({
      book: { id: inserted.insertedId.toString(), ...book },
    });
  } catch (error) {
    return next(error);
  }
}

async function updateBook(req, res, next) {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid book id. / رقم الكتاب غير صحيح." });
    }

    let changes;
    const keys = Object.keys(req.body || {});
    if (
      keys.length > 0 &&
      keys.every((key) => key === "active" || key === "featured") &&
      (typeof req.body.active === "boolean" || typeof req.body.featured === "boolean")
    ) {
      changes = {};
      if (typeof req.body.active === "boolean") changes.active = req.body.active;
      if (typeof req.body.featured === "boolean") changes.featured = req.body.featured;
    } else {
      const result = normalizeBook(req.body);
      if (result.error) return res.status(400).json({ error: result.error });
      changes = result.book;
      if (typeof req.body.active === "boolean") changes.active = req.body.active;
    }

    changes.updatedAt = new Date();
    const updated = await req.app.locals.db
      .collection("books")
      .findOneAndUpdate(
        { _id: new ObjectId(id) },
        { $set: changes },
        { returnDocument: "after" },
      );

    if (!updated) {
      return res.status(404).json({ error: "Book not found. / الكتاب غير موجود." });
    }

    return res.json({ ok: true, book: serializeDocument(updated) });
  } catch (error) {
    return next(error);
  }
}

async function deleteBook(req, res, next) {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid book id. / رقم الكتاب غير صحيح." });
    }

    const result = await req.app.locals.db
      .collection("books")
      .deleteOne({ _id: new ObjectId(id) });

    if (!result.deletedCount) {
      return res.status(404).json({ error: "Book not found. / الكتاب غير موجود." });
    }

    return res.json({ ok: true });
  } catch (error) {
    return next(error);
  }
}

async function listAdminReservations(req, res, next) {
  try {
    const filter = {};
    const status = String(req.query.status || "").trim();
    const search = String(req.query.search || "").trim().slice(0, 100);

    if (RESERVATION_STATUSES.includes(status)) filter.status = status;
    if (search) {
      const safeSearch = new RegExp(escapeRegex(search), "i");
      filter.$or = [
        { name: safeSearch },
        { email: safeSearch },
        { phone: safeSearch },
        { bookTitle: safeSearch },
      ];
    }

    const reservations = await req.app.locals.db
      .collection("reservations")
      .find(filter)
      .sort({ createdAt: -1 })
      .limit(300)
      .toArray();

    return res.json({ reservations: reservations.map(serializeDocument) });
  } catch (error) {
    return next(error);
  }
}

async function updateReservation(req, res, next) {
  try {
    const { id } = req.params;
    const status = req.body?.status;

    if (!ObjectId.isValid(id) || !RESERVATION_STATUSES.includes(status)) {
      return res.status(400).json({ error: "Invalid reservation status. / حالة الحجز غير صحيحة." });
    }

    const updated = await req.app.locals.db
      .collection("reservations")
      .findOneAndUpdate(
        { _id: new ObjectId(id) },
        { $set: { status, updatedAt: new Date() } },
        { returnDocument: "after" },
      );

    if (!updated) {
      return res.status(404).json({ error: "Reservation not found. / الحجز غير موجود." });
    }

    if (updated.email && ["confirmed", "fulfilled", "cancelled"].includes(status)) {
      await enqueueReservationStatusEmail(req.app.locals.db, updated, status).catch((err) => {
        console.error("[email] failed to enqueue status email:", err.message);
      });
    }

    return res.json({ ok: true });
  } catch (error) {
    return next(error);
  }
}

async function deleteReservation(req, res, next) {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid reservation id. / رقم الحجز غير صحيح." });
    }

    const result = await req.app.locals.db
      .collection("reservations")
      .deleteOne({ _id: new ObjectId(id) });

    if (!result.deletedCount) {
      return res.status(404).json({ error: "Reservation not found. / الحجز غير موجود." });
    }

    return res.json({ ok: true });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  login,
  getSession,
  logout,
  getStats,
  listAdminBooks,
  createBook,
  updateBook,
  deleteBook,
  listAdminReservations,
  updateReservation,
  deleteReservation,
};
