const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Book = require("../models/Book");

dotenv.config();

const books = [
  {
    title: "Atomic Habits",
    author: "James Clear",
    description: "A practical guide to building good habits and breaking bad ones.",
    category: "Non-Fiction",
    format: "Hardcover",
    availableFormats: ["Hardcover", "Paperback"],
    availableCopies: 15
  },
  {
    title: "The Alchemist",
    author: "Paulo Coelho",
    description: "A philosophical novel about following dreams and discovering purpose.",
    category: "Fiction",
    format: "Paperback",
    availableFormats: ["Paperback", "E-Book"],
    availableCopies: 10
  },
  {
    title: "Rich Dad Poor Dad",
    author: "Robert Kiyosaki",
    description: "A book about financial education and personal finance.",
    category: "Non-Fiction",
    format: "Paperback",
    availableFormats: ["Paperback", "Hardcover"],
    availableCopies: 8
  },
  {
    title: "Harry Potter and the Philosopher's Stone",
    author: "J.K. Rowling",
    description: "A young wizard discovers his magical identity and begins his journey.",
    category: "Fiction",
    format: "Hardcover",
    availableFormats: ["Hardcover", "Paperback"],
    availableCopies: 12
  },
  {
    title: "The Psychology of Money",
    author: "Morgan Housel",
    description: "Explores the relationship between human behavior and financial decisions.",
    category: "Non-Fiction",
    format: "Paperback",
    availableFormats: ["Paperback", "E-Book"],
    availableCopies: 9
  },
  {
    title: "Clean Code",
    author: "Robert C. Martin",
    description: "A guide to writing readable, maintainable and professional software.",
    category: "Academic",
    format: "Paperback",
    availableFormats: ["Paperback", "Hardcover"],
    availableCopies: 7
  },
  {
    title: "The Hobbit",
    author: "J.R.R. Tolkien",
    description: "A fantasy adventure following Bilbo Baggins on an unexpected journey.",
    category: "Fiction",
    format: "Hardcover",
    availableFormats: ["Hardcover", "Paperback"],
    availableCopies: 11
  },
  {
    title: "Think and Grow Rich",
    author: "Napoleon Hill",
    description: "A classic personal development book about achievement and success.",
    category: "Non-Fiction",
    format: "Paperback",
    availableFormats: ["Paperback"],
    availableCopies: 6
  },
  {
    title: "Introduction to Algorithms",
    author: "Thomas H. Cormen",
    description: "An academic introduction to algorithms and computer science.",
    category: "Academic",
    format: "Hardcover",
    availableFormats: ["Hardcover", "Paperback"],
    availableCopies: 5
  },
  {
    title: "The Great Gatsby",
    author: "F. Scott Fitzgerald",
    description: "A classic novel exploring wealth, ambition and the American dream.",
    category: "Fiction",
    format: "Paperback",
    availableFormats: ["Paperback", "E-Book"],
    availableCopies: 8
  },
  {
    title: "Deep Work",
    author: "Cal Newport",
    description: "Explores focused work and strategies for improving productivity.",
    category: "Non-Fiction",
    format: "Paperback",
    availableFormats: ["Paperback", "Hardcover"],
    availableCopies: 10
  },
  {
    title: "The Pragmatic Programmer",
    author: "David Thomas and Andrew Hunt",
    description: "Practical programming principles and techniques for software developers.",
    category: "Academic",
    format: "Paperback",
    availableFormats: ["Paperback", "E-Book"],
    availableCopies: 7
  },
  {
    title: "One Piece Volume 1",
    author: "Eiichiro Oda",
    description: "A manga adventure introducing Monkey D. Luffy and his pirate journey.",
    category: "Comics",
    format: "Paperback",
    availableFormats: ["Paperback"],
    availableCopies: 14
  },
  {
    title: "The Lean Startup",
    author: "Eric Ries",
    description: "A methodology for building and developing successful startups.",
    category: "Non-Fiction",
    format: "Hardcover",
    availableFormats: ["Hardcover", "Paperback"],
    availableCopies: 6
  },
  {
    title: "Charlotte's Web",
    author: "E.B. White",
    description: "A children's novel about friendship between a pig and a spider.",
    category: "Fiction",
    format: "Paperback",
    availableFormats: ["Paperback", "Hardcover"],
    availableCopies: 9
  },
  {
    title: "Computer Networking",
    author: "James Kurose and Keith Ross",
    description: "An introduction to computer networking concepts and protocols.",
    category: "Academic",
    format: "Hardcover",
    availableFormats: ["Hardcover", "Paperback"],
    availableCopies: 4
  },
  {
    title: "Naruto Volume 1",
    author: "Masashi Kishimoto",
    description: "A manga story about a young ninja pursuing recognition and friendship.",
    category: "Comics",
    format: "Paperback",
    availableFormats: ["Paperback"],
    availableCopies: 13
  },
  {
    title: "The 7 Habits of Highly Effective People",
    author: "Stephen R. Covey",
    description: "Principles for personal effectiveness and professional development.",
    category: "Non-Fiction",
    format: "Hardcover",
    availableFormats: ["Hardcover", "Paperback"],
    availableCopies: 8
  },
  {
    title: "Pride and Prejudice",
    author: "Jane Austen",
    description: "A classic novel exploring relationships, society and personal values.",
    category: "Fiction",
    format: "Paperback",
    availableFormats: ["Paperback", "E-Book"],
    availableCopies: 10
  },
  {
    title: "Database System Concepts",
    author: "Abraham Silberschatz",
    description: "An academic textbook covering database design and management.",
    category: "Academic",
    format: "Hardcover",
    availableFormats: ["Hardcover", "Paperback"],
    availableCopies: 5
  }
];

const seedBooks = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected for book seeding.");

    for (const book of books) {
      await Book.updateOne(
        { title: book.title },
        { $set: book },
        { upsert: true, runValidators: true }
      );
    }

    console.log(`${books.length} demo books seeded successfully.`);

    await mongoose.disconnect();
    process.exit(0);

  } catch (error) {
    console.error("Book seeding failed:", error);

    await mongoose.disconnect();
    process.exit(1);
  }
};

seedBooks();
