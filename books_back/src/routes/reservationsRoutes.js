const express = require("express");
const { createReservation } = require("../controllers/reservationsController");

const router = express.Router();

router.post("/", createReservation);

module.exports = router;
