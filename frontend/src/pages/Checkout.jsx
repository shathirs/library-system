import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  CheckCircle,
  ShoppingBag,
  CalendarDays,
  Mail,
  BookOpen
} from "lucide-react";
import api from "../services/api";

const RENTAL_FEE = 500;

function Checkout() {
  const navigate = useNavigate();

  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState(null);
  const [emailSent, setEmailSent] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
        navigate("/login");
        return;
    }

    const fetchCart = async () => {
        try {
            const response = await api.get("/cart");
            setCartItems(response.data.cart?.items || []);
        } catch (err) {
            console.error("Cart loading error:". err);
            setError("Unable to load your cart.");
        } finally {
            setLoading(false);
        }
    };

    fetchCart();
  }, [navigate]);

  const totalQuantity = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const totalFee = totalQuantity * RENTAL_FEE;

  const handleCheckout = async () => {
    try {
      setProcessing(true);
      setError("");

      const response = await api.post("/orders/checkout");

      setOrder(response.data.order);
      setEmailSent(response.data.emailSent);
      setCartItems([]);

    } catch (err) {
      console.error("Checkout error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to complete checkout. Please try again."
      );
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return <p className="books-message">Loading checkout...</p>;
  }

  if (order) {
    return (
      <main className="checkout-page">
        <section className="checkout-success">
          <CheckCircle size={65} />

          <h1>Rental Successful!</h1>

          <p>Your book rental order has been placed successfully.</p>

          <div className="order-confirmation">
            <h2>Order Confirmation</h2>

            <div className="confirmation-row">
              <span>Order ID</span>
              <strong>{order._id}</strong>
            </div>

            <div className="confirmation-row">
              <span>Order Date</span>
              <strong>
                {new Date(order.orderDate).toLocaleDateString()}
              </strong>
            </div>

            <div className="confirmation-row">
              <span>Due Date</span>
              <strong>
                {new Date(order.dueDate).toLocaleDateString()}
              </strong>
            </div>

            <div className="confirmation-row">
              <span>Total Fee</span>
              <strong>LKR {order.totalFee.toLocaleString()}</strong>
            </div>

            <div className="confirmation-row">
              <span>Status</span>
              <strong>{order.status}</strong>
            </div>

            <div className="email-status">
              <Mail size={19} />
              {emailSent
                ? "Confirmation email sent successfully."
                : "Your rental is confirmed, but the email could not be sent."}
            </div>
          </div>

          <div className="confirmation-buttons">
            <Link to="/my-orders" className="primary-button">
              View My Rentals
            </Link>

            <Link to="/books" className="secondary-button">
              Browse More Books
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="checkout-page">
      <section className="checkout-heading">
        <span className="section-label">FINAL STEP</span>
        <h1>Checkout</h1>
        <p>Review your rental details before confirming.</p>
      </section>

      <section className="checkout-content">
        {error && <p className="error-message">{error}</p>}

        {cartItems.length === 0 ? (
          <div className="empty-cart">
            <ShoppingBag size={55} />
            <h2>Your cart is empty</h2>
            <p>Add some books before proceeding to checkout.</p>
            <Link to="/books" className="primary-button">
              Browse Books
            </Link>
          </div>
        ) : (
          <div className="checkout-layout">
            <div className="checkout-book-list">
              <h2>Rental Summary</h2>

              {cartItems.map((item) => (
                <div className="checkout-book" key={item._id}>
                  <div className="checkout-book-icon">
                    <BookOpen size={24} />
                  </div>

                  <div>
                    <h3>{item.book?.title}</h3>
                    <p>{item.book?.author}</p>
                    <p>
                      {item.format} · Quantity: {item.quantity}
                    </p>
                  </div>

                  <strong>
                    LKR {(item.quantity * RENTAL_FEE).toLocaleString()}
                  </strong>
                </div>
              ))}
            </div>

            <aside className="checkout-summary">
              <h2>Payment Summary</h2>

              <div className="summary-row">
                <span>Total Books</span>
                <strong>{totalQuantity}</strong>
              </div>

              <div className="summary-row">
                <span>Rental Fee</span>
                <strong>LKR {totalFee.toLocaleString()}</strong>
              </div>

              <div className="summary-row">
                <span>Deposit</span>
                <strong>LKR 0</strong>
              </div>

              <div className="summary-divider" />

              <div className="summary-total">
                <span>Total Amount</span>
                <strong>LKR {totalFee.toLocaleString()}</strong>
              </div>

              <div className="due-date-note">
                <CalendarDays size={20} />
                <span>
                  Rental period: 14 days from checkout.
                </span>
              </div>

              <button
                className="checkout-button"
                onClick={handleCheckout}
                disabled={processing || cartItems.length === 0}
              >
                {processing ? "Processing..." : "Confirm Rental"}
              </button>

              <p className="mock-payment-note">
                This is a demonstration checkout. No real payment
                will be processed.
              </p>

              <button
                className="continue-shopping"
                onClick={() => navigate("/cart")}
              >
                Return to Cart
              </button>
            </aside>
          </div>
        )}
      </section>
    </main>
  );
}

export default Checkout;
