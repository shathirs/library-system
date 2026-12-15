const mongoose = require("mongoose");

// Individual Book rental details
const orderItemSchema = new mongoose.Schema({
    book: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Book",
        required: true
    },
    format: {
        type: String,
        enum: ["Hardcover", "Paperback", "E-Book"],
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        min: 1
    }
});

// Main Order Schema
const orderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    items: {
        type: [orderItemSchema],
        required: true
    },
    orderDate: {
        type: Date,
        default: Date.now
    },
    dueDate: {
        type: Date,
        required: true
    },
    rentalFee: {
        type: Number,
        required: true,
        min: 0
    },
    deposit: {
        type: Number,
        required: true,
        min: 0
    },
    totalFee: {
        type: Number,
        required: true,
        min: 0
    },
    status: {
        type: String,
        enum: ["Borrowed", "Returned"],
        default: "Borrowed"
    }
}, {
    timestamps: true
});

module.exports = mongoose.model("Order", orderSchema);