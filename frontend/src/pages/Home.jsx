import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Search } from "lucide-react";
import api from "../services/api";

function Home() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        const response = await api.get("/books");

        setBooks(response.data.books || []);
      } catch (error) {
        console.error("Unable to retrieve books:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, []);

  return (
    <main>
      <section className="hero">
        <div className="hero-content">
          <span className="hero-label">
            YOUR NEXT CHAPTER STARTS HERE
          </span>

          <h1>
            Discover Stories.
            <br />
            <span>Borrow Knowledge.</span>
          </h1>

          <p>
            Explore our collection of books, discover new
            authors, and enjoy reading without buying every book.
          </p>

          <div className="hero-buttons">
            <Link to="/books" className="primary-button">
              Explore Books <ArrowRight size={18} />
            </Link>

            <Link to="/register" className="secondary-button">
              Create Account
            </Link>
          </div>

          <div className="hero-stat">
            <BookOpen size={21} />
            <span>Discover your next favourite read</span>
          </div>
        </div>
      </section>

      <section className="categories-section">
        <div className="section-heading">
          <div>
            <span className="section-label">EXPLORE COLLECTIONS</span>
            <h2>Browse by Category</h2>
          </div>
        </div>

        <div className="category-grid">
          {["Fiction", "Non-Fiction", "Academic", "Comics"].map(
            (category) => (
              <Link
                to={`/books?category=${encodeURIComponent(category)}`}
                className="category-card"
                key={category}
              >
                <BookOpen size={25} />
                <h3>{category}</h3>
                <span>Explore collection <ArrowRight size={15} /></span>
              </Link>
            )
          )}
        </div>
      </section>

      <section className="featured-section">
        <div className="section-heading">
          <div>
            <span className="section-label">HANDPICKED FOR YOU</span>
            <h2>Featured Books</h2>
            <p>Find something interesting to read today.</p>
          </div>

          <Link to="/books" className="view-all">
            View All Books <ArrowRight size={17} />
          </Link>
        </div>

        {loading ? (
          <p>Loading books...</p>
        ) : books.length === 0 ? (
          <p>No books available at the moment.</p>
        ) : (
          <div className="book-grid">
            {books.slice(0, 8).map((book) => (
              <Link
                to={`/books/${book._id}`}
                className="book-card"
                key={book._id}
              >
                <div className="book-cover">
                  {book.coverImageId ? (
                    <img
                      src={`http://localhost:5000/api/books/${book._id}/cover`}
                      alt={book.title}
                    />
                  ) : (
                    <div className="cover-placeholder">
                      <BookOpen size={38} />
                      <span>{book.title}</span>
                    </div>
                  )}
                </div>

                <div className="book-info">
                  <span className="book-category">
                    {book.category}
                  </span>

                  <h3>{book.title}</h3>
                  <p>{book.author}</p>

                  <span className={
                    book.availableCopies > 0
                      ? "availability available"
                      : "availability unavailable"
                  }>
                    {book.availableCopies > 0
                      ? "Available"
                      : "Currently Unavailable"}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="cta-section">
        <div>
          <h2>Ready to discover your next favourite book?</h2>
          <p>Join BookNest and start exploring our library.</p>
        </div>

        <Link to="/books" className="primary-button">
          Browse Collection <ArrowRight size={18} />
        </Link>
      </section>
    </main>
  );
}

export default Home;
