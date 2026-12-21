const express = require("express");
const { listCategories } = require("../controllers/booksController");
const booksRoutes = require("./booksRoutes");
const reservationsRoutes = require("./reservationsRoutes");
const paymentsRoutes = require("./paymentsRoutes");
const adminRoutes = require("./adminRoutes");

const router = express.Router();

router.get("/health", (req, res) => {
  res.json({
    status: "ok",
    database: Boolean(req.app.locals.db),
    timestamp: new Date().toISOString(),
  });
});

router.get("/categories", listCategories);
router.use("/books", booksRoutes);
router.use("/reservations", reservationsRoutes);
router.use("/payments", paymentsRoutes);
router.use("/admin", adminRoutes);

module.exports = router;
