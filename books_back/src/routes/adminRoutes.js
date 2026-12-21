const express = require("express");
const { requireAdmin } = require("../middleware/auth");
const {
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
} = require("../controllers/adminController");

const router = express.Router();

router.post("/login", login);
router.get("/session", getSession);
router.post("/logout", logout);

router.use(requireAdmin);

router.get("/stats", getStats);
router.get("/books", listAdminBooks);
router.post("/books", createBook);
router.patch("/books/:id", updateBook);
router.delete("/books/:id", deleteBook);

router.get("/reservations", listAdminReservations);
router.patch("/reservations/:id", updateReservation);
router.delete("/reservations/:id", deleteReservation);

module.exports = router;
