const { ObjectId } = require("mongodb");
const { validateReservationCreate } = require("../validators/reservationValidator");
const { enqueueReservationConfirmation } = require("../services/emailQueue");

async function createReservation(req, res, next) {
  try {
    const validation = validateReservationCreate(req.body);
    if (validation.error) {
      return res.status(400).json({ error: validation.error });
    }

    const { bookId, name, email, phone, note } = validation.value;
    const db = req.app.locals.db;

    const book = await db
      .collection("books")
      .findOne(
        { _id: new ObjectId(bookId), active: { $ne: false } },
        { projection: { title: 1, titleEn: 1, author: 1, price: 1 } },
      );

    if (!book) {
      return res.status(404).json({ error: "Book not found. / الكتاب غير موجود." });
    }

    const reservation = {
      bookId: book._id,
      bookTitle: book.title,
      bookTitleEn: book.titleEn || book.title,
      name,
      email,
      phone,
      note,
      amount: Number(book.price || 0),
      paymentMethod: "cod",
      paymentStatus: "unpaid",
      status: "new",
      createdAt: new Date(),
    };

    const result = await db.collection("reservations").insertOne(reservation);
    const savedReservation = { ...reservation, _id: result.insertedId };

    await enqueueReservationConfirmation(db, savedReservation).catch((err) => {
      console.error("[email] failed to enqueue reservation confirmation:", err.message);
    });

    return res.status(201).json({
      message: "Reservation confirmed! A confirmation email has been queued for your address.",
      messageAr: "تم استلام طلب الحجز بنجاح، وأرسلنا رسالة تأكيد إلى بريدك الإلكتروني.",
      reservationId: result.insertedId.toString(),
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { createReservation };
