import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { addGuestCartItem } from "../services/guestCart";
import {
  BookOpen,
  ShoppingCart,
  ArrowLeft,
  CheckCircle
} from "lucide-react";
import api from "../services/api";

function BookDetails() {
  const { id } = useParams();

  const [book, setBook] = useState(null);
  const [selectedFormat, setSelectedFormat] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBook = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/books/${id}`);
        const bookData = response.data.book || response.data.data;

        setBook(bookData);

        if (bookData.availableFormats?.length > 0) {
          setSelectedFormat(bookData.availableFormats[0]);
        } else {
          setSelectedFormat(bookData.format);
        }
      } catch (err) {
        console.error("Unable to retrieve book:", err);
        setError("Unable to load book details.");
      } finally {
        setLoading(false);
      }
    };

    fetchBook();
  }, [id]);

  const handleAddToCart = async () => {
    setMessage("");
    setError("");

    const quantityValue = Number(quantity);

    if (!Number.isInteger(quantityValue) || quantityValue < 1) {
        setError("Please enter a valid quantity.");
        return;
    }

    if (quantityValue > book.availableCopies) {
        setError("Requested quantity exceeds available stock.");
        return;
    }

    try {
        setAdding(true);
        const token = localStorage.getItem("token");

        if (token) {
            await api.post("/cart", {
                bookId: book._id,
                format: selectedFormat,
                quantity: quantityValue
            });
            setMessage("Book added to your cart successfully!")
        } else {
            addGuestCartItem(book, selectedFormat, quantityValue);
            setMessage("Book added to your guest cart successfully!");
        }
    } catch (err) {
        console.error("Add to cart error:", err);
        setError(
            err.response?.data?.message || err.message || "Unable to add this book to your cart."
        );
    } finally {
        setAdding(false);
    }
  };

  if (loading) {
    return <p className="books-message">Loading book details...</p>;
  }

  if (error && !book) {
    return <p className="books-message error-message">{error}</p>;
  }

  if (!book) {
    return <p className="books-message">Book not found.</p>;
  }

  return (
    <main className="book-details-page">
      <div className="details-back">
        <Link to="/books">
          <ArrowLeft size={18} /> Back to Books
        </Link>
      </div>

      <section className="details-container">
        <div className="details-cover">
          {book.coverImageId ? (
            <img
              src={`http://localhost:5000/api/books/${book._id}/cover`}
              alt={book.title}
            />
          ) : (
            <div className="cover-placeholder">
              <BookOpen size={65} />
              <span>{book.title}</span>
            </div>
          )}
        </div>

        <div className="details-info">
          <span className="book-category">{book.category}</span>

          <h1>{book.title}</h1>

          <p className="details-author">
            By {book.author}
          </p>

          <div className="details-divider" />

          <h3>About this book</h3>

          <p className="details-description">
            {book.description}
          </p>

          <div className="details-stock">
            <CheckCircle size={19} />
            {book.availableCopies > 0
              ? `${book.availableCopies} copies available`
              : "Currently unavailable"}
          </div>

          <div className="details-divider" />

          <label className="details-label">Select Format</label>

          <div className="format-options">
            {(book.availableFormats || [book.format]).map((format) => (
              <button
                key={format}
                className={
                  selectedFormat === format
                    ? "format-option selected"
                    : "format-option"
                }
                onClick={() => setSelectedFormat(format)}
              >
                {format}
              </button>
            ))}
          </div>

          <label className="details-label">Quantity</label>

          <div className="quantity-control">
            <button
              disabled={quantity <= 1}
              onClick={() => setQuantity((current) => current - 1)}
            >
              -
            </button>

            <span>{quantity}</span>

            <button
              disabled={quantity >= book.availableCopies}
              onClick={() => setQuantity((current) => current + 1)}
            >
              +
            </button>
          </div>

          {message && (
            <p className="success-message">{message}</p>
          )}

          {error && (
            <p className="error-message">{error}</p>
          )}

          <button
            className="add-cart-button"
            onClick={handleAddToCart}
            disabled={
              adding ||
              book.availableCopies < 1 ||
              !selectedFormat
            }
          >
            <ShoppingCart size={19} />
            {adding ? "Adding..." : "Add to Cart"}
          </button>

          <p className="rental-note">
            Rental fee: LKR 500 per book (sample pricing).
          </p>
        </div>
      </section>
    </main>
  );
}

export default BookDetails;
