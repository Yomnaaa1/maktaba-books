const nodemailer = require("nodemailer");
const { config, isEmailConfigured } = require("../config/env");

const MAX_ATTEMPTS = 5;
const POLL_INTERVAL_MS = 4000;
let workerTimer = null;
let workerRunning = false;

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => {
    const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return map[ch];
  });
}

function buildConfirmationEmail(reservation) {
  const name = escapeHtml(reservation.name);
  const title = escapeHtml(reservation.bookTitle);
  const titleEn = escapeHtml(reservation.bookTitleEn || "");
  const id = escapeHtml(reservation._id);
  const amount = reservation.amount ? `${Number(reservation.amount)} EGP` : "—";
  const paymentNote =
    reservation.paymentMethod === "paymob"
      ? "تم تأكيد الدفع الإلكتروني بنجاح عبر Paymob. / Online payment confirmed via Paymob."
      : "الدفع عند الاستلام. سنتواصل معك لتأكيد الموعد. / Cash on delivery. We will contact you to confirm pickup/delivery.";

  const subject = `Books Library — تأكيد الحجز: ${reservation.bookTitle}`;
  const text = [
    `مرحبًا ${reservation.name}،`,
    `تم استلام طلب حجز كتاب: ${reservation.bookTitle}`,
    `رقم الطلب: ${reservation._id}`,
    `السعر: ${amount}`,
    paymentNote,
  ].join("\n");

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#151a24;border:1px solid #e3dfd4;border-radius:12px;overflow:hidden;">
      <div style="padding:24px;background:#1b2a4a;color:#f6f4ef;text-align:center;">
        <h1 style="margin:0;font-size:22px;">Books Library</h1>
        <p style="margin:8px 0 0;color:#e2ae56;font-size:14px;">تم استلام طلب الحجز بنجاح</p>
      </div>
      <div style="padding:24px;background:#ffffff;line-height:1.7;">
        <p style="margin:0 0 12px;">مرحبًا <strong>${name}</strong>،</p>
        <p style="margin:0 0 16px;">${escapeHtml(paymentNote)}</p>
        <table style="width:100%;border-collapse:collapse;background:#f6f4ef;border-radius:8px;overflow:hidden;">
          <tr>
            <td style="padding:10px 14px;color:#4a5365;">الكتاب / Book</td>
            <td style="padding:10px 14px;font-weight:bold;text-align:right;">${title}${titleEn && titleEn !== title ? `<br><small style="color:#707a8f;font-weight:normal;">${titleEn}</small>` : ""}</td>
          </tr>
          <tr>
            <td style="padding:10px 14px;color:#4a5365;border-top:1px solid #e3dfd4;">رقم الحجز / Ref</td>
            <td style="padding:10px 14px;text-align:right;border-top:1px solid #e3dfd4;">${id}</td>
          </tr>
          <tr>
            <td style="padding:10px 14px;color:#4a5365;border-top:1px solid #e3dfd4;">الإجمالي / Total</td>
            <td style="padding:10px 14px;font-weight:bold;text-align:right;border-top:1px solid #e3dfd4;">${amount}</td>
          </tr>
        </table>
      </div>
    </div>
  `;

  return { subject, text, html };
}

function buildStatusEmail(reservation, status) {
  const labels = {
    confirmed: { ar: "تم تأكيد حجزك", en: "Your reservation is confirmed" },
    fulfilled: { ar: "تم تسليم الكتاب", en: "Your book has been delivered" },
    cancelled: { ar: "تم إلغاء طلب الحجز", en: "Your reservation was cancelled" },
  };
  const label = labels[status] || { ar: "تحديث حالة الحجز", en: "Reservation status update" };
  const name = escapeHtml(reservation.name);
  const title = escapeHtml(reservation.bookTitle);

  const subject = `Books Library — ${label.ar}: ${reservation.bookTitle}`;
  const text = `${reservation.name} — ${label.ar} / ${label.en}: ${reservation.bookTitle}`;
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#151a24;border:1px solid #e3dfd4;border-radius:12px;overflow:hidden;">
      <div style="padding:20px;background:#1b2a4a;color:#f6f4ef;text-align:center;">
        <h2 style="margin:0;">Books Library</h2>
      </div>
      <div style="padding:24px;background:#ffffff;line-height:1.7;">
        <p>مرحبًا <strong>${name}</strong>،</p>
        <p><strong>${escapeHtml(label.ar)}</strong> — ${escapeHtml(label.en)}</p>
        <p>الكتاب: <strong>${title}</strong></p>
      </div>
    </div>
  `;

  return { subject, text, html };
}

async function enqueueJob(db, { dedupeKey, to, subject, text, html }) {
  const cleanTo = String(to || "").trim().toLowerCase();
  if (!cleanTo) return null;

  const now = new Date();
  try {
    await db.collection("email_jobs").insertOne({
      dedupeKey,
      to: cleanTo,
      subject,
      text,
      html,
      status: "queued",
      attempts: 0,
      nextAttemptAt: now,
      lockedAt: null,
      sentAt: null,
      lastError: "",
      createdAt: now,
    });
    return { queued: true };
  } catch (error) {
    if (error.code === 11000) return { duplicate: true };
    throw error;
  }
}

async function enqueueReservationConfirmation(db, reservation) {
  if (!reservation?.email) return null;
  const content = buildConfirmationEmail(reservation);
  return enqueueJob(db, {
    dedupeKey: `reservation-confirmation:${reservation._id}`,
    to: reservation.email,
    ...content,
  });
}

async function enqueueReservationStatusEmail(db, reservation, status) {
  if (!reservation?.email || !["confirmed", "fulfilled", "cancelled"].includes(status)) {
    return null;
  }
  const content = buildStatusEmail(reservation, status);
  return enqueueJob(db, {
    dedupeKey: `reservation-status:${reservation._id}:${status}`,
    to: reservation.email,
    ...content,
  });
}

function createTransporter() {
  const options = {
    host: config.email.host,
    port: config.email.port,
    secure: config.email.secure,
  };
  if (config.email.user && config.email.password) {
    options.auth = {
      user: config.email.user,
      pass: config.email.password,
    };
  }
  return nodemailer.createTransport(options);
}

function startEmailWorker(db) {
  if (workerRunning) return;
  if (!isEmailConfigured()) {
    console.log("[email] EMAIL_HOST not set — email jobs will stay queued until SMTP is configured.");
    return;
  }

  workerRunning = true;
  const transporter = createTransporter();
  const collection = db.collection("email_jobs");

  async function processNext() {
    if (!workerRunning) return;
    const now = new Date();
    const staleBefore = new Date(now.getTime() - 2 * 60 * 1000);

    try {
      await collection.updateMany(
        { status: "processing", lockedAt: { $lt: staleBefore }, attempts: { $lt: MAX_ATTEMPTS } },
        { $set: { status: "queued", lockedAt: null, nextAttemptAt: now } },
      );

      const job = await collection.findOneAndUpdate(
        { status: "queued", nextAttemptAt: { $lte: now }, attempts: { $lt: MAX_ATTEMPTS } },
        { $set: { status: "processing", lockedAt: now }, $inc: { attempts: 1 } },
        { sort: { createdAt: 1 }, returnDocument: "after" },
      );

      if (job) {
        try {
          await transporter.sendMail({
            from: config.email.from,
            to: job.to,
            subject: job.subject,
            text: job.text,
            html: job.html,
          });
          await collection.updateOne(
            { _id: job._id },
            { $set: { status: "sent", sentAt: new Date(), lockedAt: null, lastError: "" } },
          );
          console.log(`[email] sent job ${job._id} to ${job.to}`);
        } catch (error) {
          const failed = job.attempts >= MAX_ATTEMPTS;
          const retryDelay = Math.min(3000 * 2 ** (job.attempts - 1), 5 * 60 * 1000);
          await collection.updateOne(
            { _id: job._id },
            {
              $set: {
                status: failed ? "failed" : "queued",
                lockedAt: null,
                nextAttemptAt: new Date(Date.now() + retryDelay),
                lastError: String(error.message || error).slice(0, 500),
              },
            },
          );
          console.error(`[email] attempt ${job.attempts} failed:`, error.message);
        }
      }
    } catch (error) {
      console.error("[email] worker error:", error.message);
    } finally {
      if (workerRunning) {
        workerTimer = setTimeout(processNext, POLL_INTERVAL_MS);
        if (workerTimer.unref) workerTimer.unref();
      }
    }
  }

  processNext();
}

function stopEmailWorker() {
  workerRunning = false;
  if (workerTimer) clearTimeout(workerTimer);
}

module.exports = {
  isEmailConfigured,
  enqueueReservationConfirmation,
  enqueueReservationStatusEmail,
  startEmailWorker,
  stopEmailWorker,
};
