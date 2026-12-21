const crypto = require("node:crypto");
const { config, isPaymobConfigured } = require("../config/env");

async function createPaymentIntention(reservation) {
  if (!isPaymobConfigured()) {
    throw new Error("Paymob is not configured in .env.");
  }

  const amountCents = Math.round(Number(reservation.amount) * 100);
  if (!Number.isFinite(amountCents) || amountCents <= 0) {
    throw new Error("Invalid reservation amount for online payment.");
  }

  const nameParts = String(reservation.name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const firstName = nameParts.shift() || "Customer";
  const lastName = nameParts.join(" ") || "Customer";

  const payload = {
    amount: amountCents,
    currency: "EGP",
    payment_methods: [config.paymob.cardIntegrationId],
    items: [
      {
        name: String(reservation.bookTitleEn || reservation.bookTitle || "Book").slice(0, 100),
        amount: amountCents,
        description: String(reservation.bookTitle || "Book reservation").slice(0, 200),
        quantity: 1,
      },
    ],
    billing_data: {
      apartment: "NA",
      first_name: firstName,
      last_name: lastName,
      street: "NA",
      building: "NA",
      phone_number: String(reservation.phone || ""),
      city: "Cairo",
      country: "EG",
      email: String(reservation.email || "").trim() || config.paymob.defaultEmail,
      floor: "NA",
      state: "Cairo",
    },
    special_reference: String(reservation._id),
    expiration: 3600,
    redirection_url: `${config.frontendUrl}/?payment=return&reservationId=${encodeURIComponent(
      String(reservation._id),
    )}`,
  };

  if (config.paymob.notificationUrl) {
    payload.notification_url = config.paymob.notificationUrl;
  }

  const response = await fetch(`${config.paymob.apiBaseUrl}/v1/intention/`, {
    method: "POST",
    headers: {
      Authorization: `Token ${config.paymob.secretKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error("Paymob returned an unreadable response.");
  }

  if (!response.ok || !result.client_secret) {
    console.error("[paymob] intention failed:", response.status);
    throw new Error("Could not start the Paymob checkout session.");
  }

  const checkoutUrl = new URL(config.paymob.checkoutBaseUrl);
  checkoutUrl.searchParams.set("publicKey", config.paymob.publicKey);
  checkoutUrl.searchParams.set("clientSecret", result.client_secret);

  return {
    intentionId: result.id ? String(result.id) : null,
    gatewayOrderId: result.order_id ? String(result.order_id) : null,
    checkoutUrl: checkoutUrl.toString(),
  };
}

function verifyTransactionHmac(transaction, receivedHmac) {
  const secret = config.paymob.hmacSecret;
  if (!secret || !transaction || typeof receivedHmac !== "string") {
    return false;
  }

  const values = [
    transaction.amount_cents,
    transaction.created_at,
    transaction.currency,
    transaction.error_occured,
    transaction.has_parent_transaction,
    transaction.id,
    transaction.integration_id,
    transaction.is_3d_secure,
    transaction.is_auth,
    transaction.is_capture,
    transaction.is_refunded,
    transaction.is_standalone_payment,
    transaction.is_voided,
    transaction.order?.id,
    transaction.owner,
    transaction.pending,
    transaction.source_data?.pan,
    transaction.source_data?.sub_type,
    transaction.source_data?.type,
    transaction.success,
  ];

  if (values.some((v) => v === undefined || v === null)) {
    return false;
  }

  if (!/^[a-fA-F0-9]{128}$/.test(receivedHmac)) {
    return false;
  }

  const message = values.map(String).join("");
  const expected = crypto.createHmac("sha512", secret).update(message).digest();
  const received = Buffer.from(receivedHmac, "hex");

  return received.length === expected.length && crypto.timingSafeEqual(expected, received);
}

module.exports = { isPaymobConfigured, createPaymentIntention, verifyTransactionHmac };
