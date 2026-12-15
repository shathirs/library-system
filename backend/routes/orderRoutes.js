const express = require("express");
const router = express.Router();

const { checkout, getMyOrders, getOrderById } = require("../controllers/orderController");
const { protect } = require("../middleware/authMiddleware");

// checkout
router.post("/checkout", protect, checkout);

// Get logged-in user's orders
router.get("/my-orders", protect, getMyOrders);

// Get a single order
router.get("/:orderId", protect, getOrderById);

module.exports = router;