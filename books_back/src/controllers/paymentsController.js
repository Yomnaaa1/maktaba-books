const { ObjectId } = require("mongodb");
const { config, isPaymobConfigured, isEmailConfigured } = require("../config/env");
const { validateReservationCreate } = require("../validators/reservationValidator");
const { createPaymentIntention, verifyTransactionHmac } = require("../services/paymobService");
const { enqueueReservationConfirmation } = require("../services/emailQueue");

function getPaymentsConfig(_req, res) {
  return res.json({
    paymobEnabled: isPaymobConfigured(),
    emailEnabled: isEmailConfigured(),
  });
}

async function createPaymobCheckout(req, res, next) {
  let insertedId = null;

  try {
    if (!isPaymobConfigured()) {
      return res.status(503).json({
        error: "Online payment (Paymob) is not configured yet. Please choose Cash on Delivery or add Paymob keys to .env. / الدفع الإلكتروني غير مفعّل حاليًا، يرجى اختيار الدفع عند الاستلام.",
      });
    }

    const validation = validateReservationCreate({ ...req.body, paymentMethod: "paymob" });
    if (validation.error) {
      return res.status(400).json({ error: validation.error });
    }

    const { bookId, name, email, phone, note } = validation.value;
    const db = req.app.locals.db;

    const book = await db
      .collection("books")
      .findOne(
        { _id: new ObjectId(bookId), active: { $ne: false } },
        { projection: { title: 1, titleEn: 1, price: 1 } },
      );

    if (!book) {
      return res.status(404).json({ error: "Book not found. / الكتاب غير موجود." });
    }

    const amount = Number(book.price || 0);
    if (!amount || amount <= 0) {
      return res.status(400).json({
        error: "This book has no price set for online checkout. / لا يوجد سعر محدد لهذا الكتاب للدفع الإلكتروني.",
      });
    }

    const reservation = {
      bookId: book._id,
      bookTitle: book.title,
      bookTitleEn: book.titleEn || book.title,
      name,
      email,
      phone,
      note,
      amount,
      paymentMethod: "paymob",
      paymentStatus: "pending",
      paymobDetails: {},
      status: "new",
      createdAt: new Date(),
    };

    const insertResult = await db.collection("reservations").insertOne(reservation);
    insertedId = insertResult.insertedId;
    const saved = { ...reservation, _id: insertedId };

    const payment = await createPaymentIntention(saved);

    await db.collection("reservations").updateOne(
      { _id: insertedId },
      {
        $set: {
          "paymobDetails.intentionId": payment.intentionId,
          "paymobDetails.gatewayOrderId": payment.gatewayOrderId,
          updatedAt: new Date(),
        },
      },
    );

    return res.status(201).json({
      reservationId: insertedId.toString(),
      checkoutUrl: payment.checkoutUrl,
      paymentStatus: "pending",
    });
  } catch (error) {
    if (insertedId) {
      await req.app.locals.db
        .collection("reservations")
        .updateOne({ _id: insertedId }, { $set: { paymentStatus: "failed", updatedAt: new Date() } })
        .catch(() => {});
    }
    return next(error);
  }
}

async function getPaymobStatus(req, res, next) {
  try {
    const { reservationId } = req.params;
    if (!ObjectId.isValid(reservationId)) {
      return res.status(400).json({ error: "Invalid reservation ID." });
    }

    const reservation = await req.app.locals.db
      .collection("reservations")
      .findOne(
        { _id: new ObjectId(reservationId) },
        { projection: { bookTitle: 1, bookTitleEn: 1, paymentMethod: 1, paymentStatus: 1, amount: 1 } },
      );

    if (!reservation) {
      return res.status(404).json({ error: "Reservation not found." });
    }

    return res.json({
      reservationId: reservation._id.toString(),
      bookTitle: reservation.bookTitle,
      bookTitleEn: reservation.bookTitleEn || reservation.bookTitle,
      paymentMethod: reservation.paymentMethod,
      paymentStatus: reservation.paymentStatus,
      amount: reservation.amount || 0,
    });
  } catch (error) {
    return next(error);
  }
}

async function handlePaymobWebhook(req, res, next) {
  try {
    const transaction = req.body?.obj;
    const receivedHmac = req.query?.hmac;

    if (!verifyTransactionHmac(transaction, receivedHmac)) {
      return res.status(401).json({ error: "Invalid payment signature." });
    }

    const receivedIntegrationId = Number(transaction.integration_id);
    const amountCents = Number(transaction.amount_cents);
    const gatewayOrderId = String(transaction.order?.id || "");

    if (
      transaction.currency !== "EGP" ||
      receivedIntegrationId !== config.paymob.cardIntegrationId ||
      !gatewayOrderId
    ) {
      return res.status(400).json({ error: "Payment details did not match." });
    }

    const db = req.app.locals.db;
    const reservations = db.collection("reservations");

    const reservation = await reservations.findOne({
      "paymobDetails.gatewayOrderId": gatewayOrderId,
      paymentMethod: "paymob",
    });

    if (!reservation) {
      return res.status(200).json({ received: true });
    }

    const expectedCents = Math.round(Number(reservation.amount || 0) * 100);
    if (amountCents !== expectedCents) {
      return res.status(400).json({ error: "Payment amount did not match." });
    }

    if (transaction.pending === true) {
      return res.status(200).json({ received: true });
    }

    const nextPaymentStatus =
      transaction.success === true && transaction.is_refunded !== true ? "paid" : "failed";

    await reservations.updateOne(
      { _id: reservation._id, paymentStatus: "pending" },
      {
        $set: {
          paymentStatus: nextPaymentStatus,
          ...(nextPaymentStatus === "paid" ? { status: "confirmed" } : {}),
          "paymobDetails.transactionId": String(transaction.id),
          ...(nextPaymentStatus === "paid" ? { "paymobDetails.paidAt": new Date() } : {}),
          updatedAt: new Date(),
        },
      },
    );

    if (nextPaymentStatus === "paid") {
      await enqueueReservationConfirmation(db, reservation);
    }

    return res.status(200).json({ received: true });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getPaymentsConfig, createPaymobCheckout, getPaymobStatus, handlePaymobWebhook };
