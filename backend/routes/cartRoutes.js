const express = require("express");
const router = express.Router();

const { addToCart } = require("../controllers/cartController");
const { protect } = require("../middleware/authMiddleware");

// POST /api/cart
router.post("/", protect, addToCart);

module.exports = router;