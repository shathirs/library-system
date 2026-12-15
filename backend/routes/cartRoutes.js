const express = require("express");
const router = express.Router();

const { addToCart, getCart } = require("../controllers/cartController");
const { protect } = require("../middleware/authMiddleware");

// POST /api/cart
router.post("/", protect, addToCart);

// GET /api/cart
router.get("/", protect, getCart);

module.exports = router;