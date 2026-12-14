const express = require("express");
const router = express.Router();

const {
  getBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  uploadBookCover,
  getBookCover
} = require("../controllers/bookController");

const upload = require("../middleware/uploadMiddleware");

// GET /api/books
router.get("/", getBooks);

// POST /api/books
router.post("/", createBook);

// POST /api/books/:id/cover
router.post("/:id/cover", upload.single("cover"), uploadBookCover);

// GET /api/books/:id/cover
router.get("/:id/cover", getBookCover);

// GET /api/books/:id
router.get("/:id", getBookById);

// PUT /api/books/:id
router.put("/:id", updateBook);

// DELETE /api/books/:id
router.delete("/:id", deleteBook);

module.exports = router;
