const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Book title is required"],
            trim: true
        },

        author: {
            type: String,
            required: [true, "Author name is required"],
            trim: true
        },

        description: {
            type: String,
            required: [true, "Book description is required"],
        },

        category: {
            type: String,
            required: [true, "Book category is required"],
            enum: ["Fiction", "Non-Fiction", "Academic", "Comics"]
        },

        format: {
            type: String,
            required: true,
            enum: ["Hardcover", "Paperback", "E-Book"]
        },

        availableFormats: {
            type: [{
                type: String,
                enum: ["Hardcover", "Paperback", "E-Book"]
            }],
            default: function() {
                return [this.format];
            }
        },

        availableCopies: {
            type: Number,
            required: true,
            min: 0,
            default: 1
        },

        coverImageId: {
            type: mongoose.Schema.Types.ObjectId,
            default: null
        }
    },
    {
        timestamps: true
    }
);

bookSchema.index({ title: 'text', author: 'text', description: 'text' });

const Book = mongoose.model('Book', bookSchema);
module.exports = Book;