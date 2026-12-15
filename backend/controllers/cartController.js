const Cart = require("../models/Cart");
const Book = require("../models/Book");
const mongoose = require("mongoose");

const addToCart = async (req, res) => {
    try {
        const { bookId, format, quantity = 1 } = req.body;

        if (!bookId || !format) {
            return res.status(400).json({
                success: false,
                message: "Please provide bookId and format"
            });
        }

        if (!require("mongoose").isValidObjectId(bookId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid book ID"
            });
        }

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be a positive integer"
            });
        }

        const book = await Book.findById(bookId);

        if (!book) {
            return res.status(404).json({
                success: false,
                message: "Book not found"
            });
        }

        if (!book.availableFormats.includes(format)) {
            return res.status(400).json({
                success: false,
                message: "Selected format is not available for this book"
            });
        }

        if (quantity > book.availableCopies) {
            return res.status(400).json({
                success: false,
                message: "Not enough copies available"
            });
        }

        let cart = await Cart.findOne({ user: req.userId });

        if (!cart) {
            cart = new Cart({ user: req.userId, items: [] });
        }

        const existingItem = cart.items.find(
            (item) => item.book.toString() === bookId && item.format === format
        );

        const currentBookQuantity = cart.items
        .filter((item) => item.book.toString() === bookId)
        .reduce((total, item) => total + item.quantity, 0);

        const requestTotal = currentBookQuantity + quantity;

        if (requestTotal > book.availableCopies) {
            return res.status(400).json({
                success: false,
                message: "Not enough copies available for the requested quantity"
            });
        }

        // Update existing item or add a new item
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            cart.items.push({ book: bookId, format, quantity });
        }

        await cart.save();
        await cart.populate("items.book");

        res.status(200).json({
            success: true,
            message: "Book added to cart successfully",
            cart
        });
    } catch (error) {
        console.error("Error adding to cart:", error);
        res.status(500).json({
            success: false,
            message: "Unable to add book to cart",
            error: error.message
        });
    }
};

const getCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.userId }).populate("items.book");

        // If no cart exists, return an empty cart
        if (!cart) {
            return res.status(200).json({
                success: true,
                message: "Cart is empty",
                cart: { items: [] }
            });
        }

        res.status(200).json({
            success: true,
            message: "Cart retrieved successfully",
            cart
        });
    } catch (error) {
        console.error("Get cart error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve cart"
        });
    }
};

// Update cart item quantity
const updateCartItem = async (req, res) => {
    try {
        const { itemId } = req.params;
        const { quantity } = req.body;

        if (!mongoose.isValidObjectId(itemId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid cart item ID"
            });
        }

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be a positive integer"
            });
        }

        const cart = await Cart.findOne({ user: req.userId });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found"
            });
        }

        const cartItem = cart.items.id(itemId);

        if (!cartItem) {
            return res.status(404).json({
                success: false,
                message: "Cart item not found"
            });
        }

        const book = await Book.findById(cartItem.book);

        if (!book) {
            return res.status(404).json({
                success: false,
                message: "Book not found"
            });
        }

        // Check total quantity of the book in the cart
        const otherQuantities = cart.items
            .filter(item => item.book.toString() === book._id.toString() && item._id.toString() !== itemId)
            .reduce((total, item) => total + item.quantity, 0);

        if (otherQuantities + quantity > book.availableCopies) {
            return res.status(400).json({
                success: false,
                message: "Requested quantity exceeds available copies"
            });
        }

        // Update the quantity
        cartItem.quantity = quantity;
        await cart.save();
        await cart.populate("items.book");

        return res.status(200).json({
            success: true,
            message: "Cart item updated successfully",
            cart
        });
    } catch (error) {
        console.error("Update cart item error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to update cart item"
        });
    }
};

// Delete cart item
const deleteCartItem = async (req, res) => {
    try {
        const { itemId } = req.params;

        if(!mongoose.isValidObjectId(itemId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid cart item ID"
            });
        }

        // Find the user's cart
        const cart = await Cart.findOne({ user: req.userId });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found"
            });
        }

        // Find cart item
        const cartItem = cart.items.id(itemId);

        if (!cartItem) {
            return res.status(404).json({
                success: false,
                message: "Cart item not found"
            });
        }

        // Remove the item from the cart
        cartItem.deleteOne();
        await cart.save();
        await cart.populate("items.book");

        res.status(200).json({
            success: true,
            message: "Book removed from cart successfully",
            cart
        });
    } catch (error) {
        console.error("Delete cart item error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to remove book from cart"
        });
    }
};

module.exports = {
    addToCart,
    getCart,
    updateCartItem,
    deleteCartItem
};
