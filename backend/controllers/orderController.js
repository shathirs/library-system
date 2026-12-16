const mongoose = require("mongoose");
const Cart = require("../models/Cart");
const Order = require("../models/Order");
const Book = require("../models/Book");
const User = require("../models/User");
const { sendRentalConfirmation } = require("../utils/sendEmail");

// Sample rental pricing (LKR)
const RENTAL_FEE_PER_BOOK = 500;
const DEPOSIT_PER_BOOK = 0;

// Checkout API
const checkout = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        let createdOrderId = null;

        await session.withTransaction(async () => {
            const cart = await Cart.findOne({
                user: req.userId
            })
            .session(session)
            .populate("items.book");

            if (!cart || cart.items.length === 0) {
                const error = new Error("Your cart is empty");
                error.statusCode = 400;
                throw error;
            }

            const bookQuantities = new Map();
            for (const item of cart.items) {
                if (!item.book) {
                    const error = new Error("A book in your cart no longer exists");
                    error.statusCode = 400;
                    throw error;
                }

                if (!item.book.availableFormats.includes(item.format)) {
                    const error = new Error(
                        `${item.book.title} is not available in ${item.format}`
                    );
                    error.statusCode = 400;
                    throw error;
                }

                const bookId = item.book._id.toString();

                bookQuantities.set(
                    bookId,
                    (bookQuantities.get(bookId) || 0) + item.quantity
                );
            }

            // Check and reduce available copies
            for (const [bookId, quantity] of bookQuantities) {
                const updatedBook = await Book.findOneAndUpdate(
                    {
                        _id: bookId,
                        availableCopies: { $gte: quantity }
                    },
                    {
                        $inc: { availableCopies: -quantity }
                    },
                    {
                        new: true,
                        session
                    }
                );

                if (!updatedBook) {
                    const error = new Error(
                        "Not enough copies available for one or more books"
                    );
                    error.statusCode = 400;
                    throw error;
                }
            }

            // Calculate rental fee and deposit
            const totalQuantity = cart.items.reduce(
                (total, item) => total + item.quantity,
                0
            );

            const rentalFee = totalQuantity * RENTAL_FEE_PER_BOOK;
            const deposit = totalQuantity * DEPOSIT_PER_BOOK;
            const totalFee = rentalFee + deposit;

            // Calculate due date (14 days)
            const orderDate = new Date();
            const dueDate = new Date(orderDate);

            dueDate.setDate(dueDate.getDate() + 14);

            // Create rental order
            const newOrder = await Order.create(
                [{
                    user: req.userId,
                    items: cart.items.map(item => ({
                        book: item.book._id,
                        format: item.format,
                        quantity: item.quantity
                    })),
                    orderDate,
                    dueDate,
                    rentalFee,
                    deposit,
                    totalFee
                }],
                { session }
            );

            createdOrderId = newOrder[0]._id;

            // Clear the user's cart
            cart.items = [];
            await cart.save({ session });
        });

        // Get the completed order
        const order = await Order.findById(createdOrderId)
        .populate("items.book")

        // User's email address
        const user = await User.findById(req.userId)
        .select("name email");

        let emailSent = false;
        try{
            if (user) {
                await sendRentalConfirmation(user, order);
                emailSent = true;
                console.log("Rental confirmation email sent successfully");
            }
        } catch (emailError) {
            console.error("Email sending failed:", emailError.message);
        }

        // Send checkout response
        res.status(201).json({
            success: true,
            message: "Checkout completed successfully",
            emailSent,
            order
        });
    } catch (error) {
        console.error("Checkout error:", error);
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Checkout failed"
        });

    } finally {
        await session.endSession();
    }
};

// Get all orders
const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.userId })
        .populate("items.book", "title author category format")
        .sort({ orderDate: -1 });

        res.status(200).json({
            success: true,
            count: orders.length,
            orders
        });

    } catch (error) {
        console.error("Get my orders error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve your orders"
        });
    }
};

// Get details of a single order
const getOrderById = async (req, res) => {
    try {
        const { orderId } = req.params;

        if (!mongoose.isValidObjectId(orderId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID"
            });
        }

        // Find order belonging to the logged-in user
        const order = await Order.findOne({
            _id: orderId,
            user: req.userId
        }).populate("items.book", "title author description category");

        if (!order) {
            return res.status(404).json({
                success:false,
                message: "Order not found"
            });
        }

        res.status(200).json({
            success: true,
            order
        });

    } catch (error) {
        console.error("Get order details error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve order details"
        });
    }
};

module.exports = {
    checkout,
    getMyOrders,
    getOrderById
};