import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { BookOpen, ChevronRight, ChevronLeft } from "lucide-react";
import api from "../services/api";

function Books(){
    const [searchParams] = useSearchParams();

    const [books, setBooks] = useState([]);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState(
        searchParams.get("category") || ""
    );
    const [format, setFormat] = useState("");
    const [availability, setAvailability] = useState("all");

    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchBooks = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get("/books", {
                    params: { search, category, format, availability, page, limit: 8}
                });

                setBooks(response.data.books || []);
                setTotalPages(response.data.totalPages || 1);
            } catch (err) {
                console.error("Error retrieving books:", err);
                setError("Unable to load books. Please try again.");
                setBooks([]);
            } finally {
                setLoading(false);
            }
        };

        fetchBooks();
    }, [search, category, format, availability, page]);

    const handleFilterChange = (setter, value) => {
        setter(value);
        setPage(1);
    };

    return (
        <main className="books-page">
            <section className="books-heading">
                <span className="section-label">EXPLORE OUR LIBRARY</span>
                <h1>Browse Books</h1>
                <p>Discover your next favourite book from our collection.</p>
            </section>

            <section className="books-content">
                <div className="books-toolbar">
                    <div className="search-box">
                        <input type="text" placeholder="Search by title, autor, or description..." value={search} onChange={(e) => handleFilterChange(setSearch, e.target.value)} />
                    </div>

                    <select value={category} onChange={(e) => handleFilterChange(setCategory, e.target.value)}>
                        <option value="">All Categories</option>
                        <option value="Fiction">Fiction</option>
                        <option value="Non-Fiction">Non-Fiction</option>
                        <option value="Academic">Academic</option>
                        <option value="Comics">Comics</option>
                    </select>

                    <select value={format} onChange={(e) => handleFilterChange(setFormat, e.target.value)} >
                        <option value="">All Formats</option>
                        <option value="Hardcover">Hardcover</option>
                        <option value="Paperback">Paperback</option>
                        <option value="E-Book">E-Book</option>
                    </select>

                    <select value={availability} onChange={(e) => handleFilterChange(setAvailability, e.target.value)} >
                        <option value="all">All Books</option>
                        <option value="available">Available Only</option>
                    </select>
                </div>

                {loading ? (
                    <p className="books-message">Loading books...</p>
                ) : error ? (
                    <p className="books-message">{error}</p>
                ) : (
                    <>
                    <div className="books-results-heading">
                        <h2>Our Collection</h2>
                        <span>{books.length} books on this page</span>
                    </div>

                    <div className="book-grid">
                        {books.map((book) => (
                            <Link to={`/books/${book._id}`} className="book-card" key={book._id} >
                                <div className="book-cover">
                                    {book.coverImageId ? (
                                        <img src={`http://localhost:5000/api/books/${book._id}/cover`} alt={book.title} />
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
                                        book.availableCopies > 0 ? "availability available" : "availability unavailable"}>
                                            {book.availableCopies > 0 ? `${book.availableCopies} copies available` : "Currently available"}
                                        </span>
                                </div>
                            </Link>
                        ))}
                    </div>

                    <div className="pagination">
                        <button disabled={page <= 1} onClick={() => setPage((current) => current-1)} >
                            <ChevronLeft size={18} /> Previous
                        </button>

                        <span>
                            page {page} of {totalPages}
                        </span>

                        <button disabled={page >= totalPages} onClick={() => setPage((current) => current + 1)}>
                            Next <ChevronRight size={18} />
                        </button>
                    </div>
                    </>
                )}
            </section>
        </main>
    );
}

export default Books;