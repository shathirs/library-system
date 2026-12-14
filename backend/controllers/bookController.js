const mongoose = require("mongoose");
const Book = require("../models/Book");
const { Readable } = require("stream");
const { getGridFSBucket } = require("../config/gridfs");

// Get all books
const getBooks = async (req, res) => {
  try {
    const { 
        search, category, format, availability = "all", page = 1, limit = 10 } = req.query;

    // Validate page and limit
    const currentPage = Number(page);
    const pageSize = Number(limit);

    if (
        !Number.isInteger(currentPage) || currentPage < 1 ||
        !Number.isInteger(pageSize) || pageSize < 1 || pageSize > 100
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid page or limit value. Page and limit must be positive integers, and limit must not exceed 100."
        });
    }

    // Validate Category
    const allowedCategories = ["Fiction", "Non-Fiction", "Academic", "Comics"];
    if (category && !allowedCategories.includes(category)) {
        return res.status(400).json({
            success: false,
            message: "Invalid category"
        });
    }

    // New Validate Format
    const allowedFormats = ["Hardcover", "Paperback", "E-Book"];
    if (format && !allowedFormats.includes(format)) {
        return res.status(400).json({
            success: false,
            message: "Invalid format"
        });
    }

    const filter = {};

    // Search filter by title, author, or description
    if (search && search.trim()) {
        filter.$text = { $search: search.trim() };
    };

    // Category filter
    if (category) {
        filter.category = category;
    }

    // Filter by available format
    if (format) {
        filter.availableFormats = format;
    }

    // Filter books that have available copies
    if (availability === "available") {
        filter.availableCopies = {
            $gt: 0
        };
    }

    // Count total books matching the filter
    const totalBooks = await Book.countDocuments(filter);

    // Calculate how many books to skip
    const skip = (currentPage - 1) * pageSize;

    // Fetch books with pagination
    const books = await Book.find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(pageSize);

    // Return paginated response
    res.status(200).json({
        success: true,
        totalBooks,
        currentPage,
        totalPages: Math.ceil(totalBooks / pageSize),
        pageSize,
        count: books.length,
        books
    });

  } catch (error) {
    console.error("Error retrieving books:", error.message);
    res.status(500).json({
        success: false,
        message: "Unable to retrieve books"
    });
  }
};

// Get a single book by ID
const getBookById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)){
            return res.status(400).json({
                success: false,
                message: "Invalid book ID"
            });
        }

        const book = await Book.findById(id);
        
        if (!book) {
            return res.status(404).json({
                success: false,
                message: "Book not found"
            });
        }

        res.status(200).json({
            success: true,
            book
        });

    } catch (error) {
        console.error("Error retrieving book:", error.message);
        res.status(500).json({
            success: false,
            message: "Unable to retrieve book"
        });
    }
};

// Create a new book
const createBook = async (req, res) => {
    try {
        const { title, author, description, category, format, availableFormats, availableCopies} = req.body;

        if (!title || !author || !description || !category || !format || !availableCopies === undefined)
            {
                return res.status(400).json({
                    success: false,
                    message: "Please provide all required fields"
                });
            } 

            const book = await Book.create({
                title,
                author,
                description,
                category,
                format,
                availableFormats: availableFormats || [format],
                availableCopies
            });

            res.status(201).json({
                success: true,
                message: "Book created successfully",
                book
            });
    } catch (error) {
        console.error("Error creating book:", error.message);

        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// Update a book by ID
const updateBook = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid book ID"
            });
        }

        const allowedFields = ["title", "author", "description", "category", "format", "availableFormats", "availableCopies"];
        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided for update"
            });
        }

        const book = await Book.findByIdAndUpdate(
            id,
            { $set: updates },
            { new: true, runValidators: true }
        );

        if (!book) {
            return res.status(404).json({
                success: false,
                message: "Book not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Book updated successfully",
            book
        });
    } catch (error) {
        console.error("Error updating book:", error.message);

        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// Delete a book by ID
const deleteBook = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid book ID"
            });
        }

        const book = await Book.findByIdAndDelete(id);

        if (!book) {
            return res.status(404).json({
                success: false,
                message: "Book not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Book deleted successfully"
        });
    } catch (error) {
        console.error("Error deleting book:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to delete book"
        });
    }
};


// Upload a book cover image to MongoDB GridFS
const uploadBookCover = async (req, res) => {
  try {
    const { id } = req.params;

    // Check book ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid book ID"
      });
    }

    // Check whether an image was uploaded
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a book cover image"
      });
    }

    // Find the book
    const book = await Book.findById(id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found"
      });
    }

    // Get GridFS bucket
    const bucket = getGridFSBucket();

    // Create a GridFS upload stream
    const uploadStream = bucket.openUploadStream(
      `${Date.now()}-${req.file.originalname}`,
      {
        metadata: {
          contentType: req.file.mimetype,
          bookId: book._id
        }
      }
    );

    // Upload image buffer to GridFS
    const fileId = await new Promise((resolve, reject) => {
      uploadStream.on("finish", () => {
        resolve(uploadStream.id);
      });

      uploadStream.on("error", reject);

      Readable.from(req.file.buffer).pipe(uploadStream);
    });

    // Save GridFS file ID in Book collection
    const oldCoverImageId = book.coverImageId;

    book.coverImageId = fileId;
    await book.save();

    // Delete previous cover after successfully saving the new one
    if (oldCoverImageId) {
      try {
        await bucket.delete(oldCoverImageId);
      } catch (deleteError) {
        console.error("Unable to delete previous cover:", deleteError.message);
      }
    }

    res.status(200).json({
      success: true,
      message: "Book cover uploaded successfully",
      coverImageId: fileId
    });

  } catch (error) {
    console.error("Book cover upload error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to upload book cover",
      error: error.message
    });
  }
};

// Get a book cover image from MongoDB GridFS
const getBookCover = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate book ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid book ID"
      });
    }

    // Find the book
    const book = await Book.findById(id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found"
      });
    }

    // Check whether the book has a cover
    if (!book.coverImageId) {
      return res.status(404).json({
        success: false,
        message: "Book cover image not found"
      });
    }

    // Get GridFS bucket
    const bucket = getGridFSBucket();

    // Find image information in GridFS
    const files = await bucket.find({
      _id: book.coverImageId
    }).toArray();

    if (files.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Image does not exist in GridFS"
      });
    }

    const file = files[0];

    // Set response headers
    res.set(
      "Content-Type",
      file.metadata?.contentType || "application/octet-stream"
    );

    res.set("Content-Disposition", "inline");

    // Download image from GridFS
    const downloadStream = bucket.openDownloadStream(
      book.coverImageId
    );

    // Handle download errors
    downloadStream.on("error", (error) => {
      console.error("Image download error:", error);

      if (!res.headersSent) {
        res.status(500).json({
          success: false,
          message: "Unable to retrieve book cover"
        });
      } else {
        res.destroy(error);
      }
    });

    // Send image to client
    downloadStream.pipe(res);

  } catch (error) {
    console.error("Book cover retrieval error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve book cover"
    });
  }
};


module.exports = {
    getBooks,
    getBookById,
    createBook,
    updateBook,
    deleteBook,
    uploadBookCover,
    getBookCover
};