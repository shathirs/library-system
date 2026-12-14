const express = require("express");
const router = express.Router();

const {
  getBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  uploadBookCover
} = require("../controllers/bookController");

const upload = require("../middleware/uploadMiddleware");

// GET /api/books
router.get("/", getBooks);

// GET /api/books/:id
router.get("/:id", getBookById);

// POST /api/books
router.post("/", createBook);

// POST /api/books/:id/cover
router.post("/:id/cover", upload.single("cover"), uploadBookCover);

// PUT /api/books/:id
router.put("/:id", updateBook);

// DELETE /api/books/:id
router.delete("/:id", deleteBook);

module.exports = router;
