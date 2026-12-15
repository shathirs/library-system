const express = require("express");
const router = express.Router();

const { addToCart, getCart, updateCartItem } = require("../controllers/cartController");
const { protect } = require("../middleware/authMiddleware");

// POST /api/cart
router.post("/", protect, addToCart);

// GET /api/cart
router.get("/", protect, getCart);

// PUT /api/cart/:itemId
router.put("/:itemId", protect, updateCartItem);

module.exports = router;