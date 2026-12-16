import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingCart, Trash2, Plus, Minus, ArrowRight, BookOpen } from "lucide-react";
import api from "../services/api";
import { getGuestCart, updateGuestCartItem, removeGuestCartItem } from "../services/guestCart";

const RENTAL_FEE = 500;

function Cart() {
  const [cartItems, setCartItems] = useState(() =>
    localStorage.getItem("token") ? [] : getGuestCart()
  );
  const [loading, setLoading] = useState(() =>
    Boolean(localStorage.getItem("token"))
  );
  const [error, setError] = useState("");
  const [updatingItem, setUpdatingItem] = useState("");

  const fetchCart = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (token) {
        // Logged-in user: retrieve cart from MongoDB
        const response = await api.get("/cart");
        setCartItems(response.data.cart?.items || []);
      } else {
        // Guest use: retrieve cart from LocalStorage
        setCartItems(getGuestCart());
      }
    } catch (err) {
      console.error("Cart retrieval error:", err);
      setError(
        err.response?.data?.message || "Unable to load your cart."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      return;
    }

    let active = true;

    const loadCart = async () => {
      try {
        const response = await api.get("/cart");
        if (active) {
          setCartItems(response.data.cart?.items || []);
        }
      } catch (err) {
        console.error("Cart retrieval error:", err);
        if (active) {
          setError(
            err.response?.data?.message || "Unable to load your cart."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadCart();

    return () => {
      active = false;
    };
  }, []);

  const updateQuantity = async (itemId, quantity) => {
    try {
        setUpdatingItem(itemId);
        setError("");

        if (!Number.isInteger(quantity) || quantity < 1) {
            setError("Quantity must be at least 1.");
            return;
        }

        const token = localStorage.getItem("token");

        if (token) {
            await api.put(`/cart/${itemId}`, { quantity });
            await fetchCart();
        } else {
            const updatedCart = updateGuestCartItem(itemId, quantity);
            setCartItems(updatedCart);
        }
    } catch (err) {
        console.error("Update cart error:", err);
        setError(
            err.response?.data?.message || err.message || "Unable to update quantity."
        );
    } finally {
        setUpdatingItem("");
    }
  };

  const removeItem = async (itemId) => {
    if (!window.confirm("Are you sure you want to remove this book?")) {
        return;
    }

    try {
        setUpdatingItem(itemId);
        setError("");

        const token = localStorage.getItem("token");

        if (token) {
            await api.delete(`/cart/${itemId}`);
            await fetchCart();
        } else {
            const updatedCart = removeGuestCartItem(itemId);
            setCartItems(updatedCart);
        }
    } catch (err) {
        console.error("Remove cart item error:", err);
        setError(
            err.response?.data?.message || "Unable to remove this book."
        );
    } finally {
        setUpdatingItem("");
    }
  };

  const totalQuantity = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const totalFee = totalQuantity * RENTAL_FEE;

  if (loading) {
    return <p className="books-message">Loading your cart...</p>;
  }

  if (error) {
    return <p className="books-message error-message">{error}</p>;
  }

  return (
    <main className="cart-page">
      <section className="cart-heading">
        <span className="section-label">YOUR SELECTION</span>
        <h1>Shopping Cart</h1>
        <p>Review your selected books before checkout.</p>
      </section>

      <section className="cart-content">
        {cartItems.length === 0 ? (
          <div className="empty-cart">
            <ShoppingCart size={55} />
            <h2>Your cart is empty</h2>
            <p>Explore our library and find something to read.</p>

            <Link to="/books" className="primary-button">
              Browse Books <ArrowRight size={18} />
            </Link>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="cart-items">
              <div className="cart-items-heading">
                <h2>Your Books ({cartItems.length})</h2>
              </div>

              {cartItems.map((item) => {
                const book = item.book;

                if (!book) return null;

                return (
                  <div className="cart-item" key={item._id}>
                    <div className="cart-item-cover">
                      {book.coverImageId ? (
                        <img
                          src={`http://localhost:5000/api/books/${book._id}/cover`}
                          alt={book.title}
                        />
                      ) : (
                        <BookOpen size={35} />
                      )}
                    </div>

                    <div className="cart-item-info">
                      <span className="book-category">
                        {book.category}
                      </span>

                      <h3>{book.title}</h3>
                      <p>By {book.author}</p>
                      <p>Format: {item.format}</p>

                      <div className="cart-item-bottom">
                        <div className="quantity-control">
                          <button
                            disabled={
                              item.quantity <= 1 ||
                              updatingItem === item._id
                            }
                            onClick={() =>
                              updateQuantity(
                                item._id,
                                item.quantity - 1
                              )
                            }
                          >
                            <Minus size={15} />
                          </button>

                          <span>{item.quantity}</span>

                          <button
                            disabled={
                              updatingItem === item._id ||
                              item.quantity >= book.availableCopies
                            }
                            onClick={() =>
                              updateQuantity(
                                item._id,
                                item.quantity + 1
                              )
                            }
                          >
                            <Plus size={15} />
                          </button>
                        </div>

                        <button
                          className="remove-item"
                          disabled={updatingItem === item._id}
                          onClick={() => removeItem(item._id)}
                        >
                          <Trash2 size={17} />
                          Remove
                        </button>
                      </div>
                    </div>

                    <div className="cart-item-price">
                      LKR {item.quantity * RENTAL_FEE}
                    </div>
                  </div>
                );
              })}
            </div>

            <aside className="cart-summary">
              <h2>Order Summary</h2>

              <div className="summary-row">
                <span>Total Books</span>
                <span>{totalQuantity}</span>
              </div>

              <div className="summary-row">
                <span>Rental Fee</span>
                <span>LKR {totalFee.toLocaleString()}</span>
              </div>

              <div className="summary-row">
                <span>Deposit</span>
                <span>LKR 0</span>
              </div>

              <div className="summary-divider" />

              <div className="summary-total">
                <span>Total</span>
                <strong>LKR {totalFee.toLocaleString()}</strong>
              </div>

              <Link to="/checkout" className="checkout-button">
                Proceed to Checkout <ArrowRight size={18} />
              </Link>

              <Link to="/books" className="continue-shopping">
                Continue Shopping
              </Link>
            </aside>
          </div>
        )}
      </section>
    </main>
  );
}

export default Cart;
