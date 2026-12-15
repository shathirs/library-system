const express = require("express");
const router = express.Router();

const { addToCart, getCart, updateCartItem, deleteCartItem } = require("../controllers/cartController");
const { protect } = require("../middleware/authMiddleware");

// POST /api/cart
router.post("/", protect, addToCart);

// GET /api/cart
router.get("/", protect, getCart);

// PUT /api/cart/:itemId
router.put("/:itemId", protect, updateCartItem);

// DELETE /api/cart/:itemId
router.delete("/:itemId", protect, deleteCartItem);

module.exports = router;