const express = require("express");
const { listBooks, getBookById } = require("../controllers/booksController");

const router = express.Router();

router.get("/", listBooks);
router.get("/:id", getBookById);

module.exports = router;
