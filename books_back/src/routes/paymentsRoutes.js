const express = require("express");
const {
  getPaymentsConfig,
  createPaymobCheckout,
  getPaymobStatus,
  handlePaymobWebhook,
} = require("../controllers/paymentsController");

const router = express.Router();

router.get("/config", getPaymentsConfig);
router.post("/paymob/checkout", createPaymobCheckout);
router.get("/paymob/status/:reservationId", getPaymobStatus);
router.post("/paymob/webhook", handlePaymobWebhook);

module.exports = router;
