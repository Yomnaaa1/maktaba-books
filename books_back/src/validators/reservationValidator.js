const { ObjectId } = require("mongodb");

const RESERVATION_STATUSES = ["new", "confirmed", "fulfilled", "cancelled"];
const PAYMENT_METHODS = ["cod", "paymob"];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateReservationCreate(body = {}) {
  const bookId = String(body.bookId || "").trim();
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const phone = String(body.phone || "").trim();
  const note = String(body.note || "").trim();
  const paymentMethod = PAYMENT_METHODS.includes(body.paymentMethod) ? body.paymentMethod : "cod";

  if (!ObjectId.isValid(bookId)) {
    return { error: "Please select a valid book. / اختاري كتابًا صحيحًا." };
  }
  if (name.length < 2 || name.length > 100) {
    return { error: "Please enter a valid name. / اكتبي اسمًا صحيحًا." };
  }
  if (!EMAIL_REGEX.test(email) || email.length > 180) {
    return { error: "Please enter a valid email address. / اكتبي بريدًا إلكترونيًا صحيحًا." };
  }
  if (!/^[+\d\s()-]{8,20}$/.test(phone)) {
    return { error: "Please enter a valid phone number. / اكتبي رقم هاتف صحيحًا." };
  }
  if (note.length > 500) {
    return { error: "Note is too long (max 500 chars). / الملاحظة طويلة جدًا." };
  }

  return { value: { bookId, name, email, phone, note, paymentMethod } };
}

module.exports = { RESERVATION_STATUSES, PAYMENT_METHODS, validateReservationCreate };
