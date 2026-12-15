const express = require("express");
const router = express.Router();

const { checkout, getMyOrders } = require("../controllers/orderController");
const { protect } = require("../middleware/authMiddleware");

// checkout
router.post("/checkout", protect, checkout);

// Get logged-in user's orders
router.get("/my-orders", protect, getMyOrders);

module.exports = router;