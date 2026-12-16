import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, CalendarDays, Clock, Package } from "lucide-react";
import api from "../services/api";

const requestOrders = async () => {
  const response = await api.get("/orders/my-orders");
  return response.data.orders || [];
};

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");
      setOrders(await requestOrders());

    } catch (err) {
      console.error("Fetch orders error:", err);

      if (err.response?.status === 401) {
        setError("Please sign in to view your rentals.");
      } else {
        setError("Unable to retrieve your rentals. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    requestOrders()
      .then((result) => {
        if (active) {
          setOrders(result);
        }
      })
      .catch((err) => {
        console.error("Fetch orders error:", err);

        if (active) {
          if (err.response?.status === 401) {
            setError("Please sign in to view your rentals.");
          } else {
            setError("Unable to retrieve your rentals. Please try again.");
          }
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  };

  if (loading) {
    return (
      <div className="orders-page">
        <p className="orders-message">Loading your rentals...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="orders-page">
        <div className="orders-message">
          <p>{error}</p>
          {error.includes("sign in") ? (
            <Link to="/login" className="orders-browse-button">
              Sign In
            </Link>
          ) : (
            <button
              onClick={() => {
                setLoading(true);
                setError("");
                void fetchOrders();
              }}
              className="orders-browse-button"
            >
              Try Again
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <main className="orders-page">
      <div className="orders-heading">
        <span className="section-label">YOUR ACCOUNT</span>
        <h1>My Rentals</h1>
        <p>Keep track of your borrowed books and rental due dates.</p>
      </div>

      {orders.length === 0 ? (
        <div className="orders-empty">
          <BookOpen size={45} />
          <h2>No rentals yet</h2>
          <p>Your borrowed books will appear here after checkout.</p>
          <Link to="/books" className="orders-browse-button">
            Browse Books
          </Link>
        </div>
      ) : (
        <div className="orders-list">
          <div className="orders-results-heading">
            <h2>Your Rental History</h2>
            <span>{orders.length} order(s)</span>
          </div>

          {orders.map((order) => (
            <article className="order-card" key={order._id}>
              <div className="order-card-header">
                <div>
                  <span className="order-label">ORDER ID</span>
                  <p className="order-id">{order._id}</p>
                </div>

                <span
                  className={`order-status ${
                    order.status === "Returned" ? "returned" : "borrowed"
                  }`}
                >
                  {order.status}
                </span>
              </div>

              <div className="order-dates">
                <div>
                  <CalendarDays size={18} />
                  <div>
                    <span>Rental Date</span>
                    <strong>{formatDate(order.orderDate)}</strong>
                  </div>
                </div>

                <div>
                  <Clock size={18} />
                  <div>
                    <span>Due Date</span>
                    <strong>{formatDate(order.dueDate)}</strong>
                  </div>
                </div>
              </div>

              <div className="order-items-section">
                <h3>
                  <Package size={18} />
                  Borrowed Books
                </h3>

                {order.items?.map((item) => (
                  <div className="order-book-item" key={item._id}>
                    <div>
                      <strong>
                        {item.book?.title || "Book no longer available"}
                      </strong>
                      <span>
                        {item.book?.author || "Unknown author"} · {item.format}
                      </span>
                    </div>

                    <span>Qty: {item.quantity}</span>
                  </div>
                ))}
              </div>

              <div className="order-card-footer">
                <span>Total Rental Fee</span>
                <strong>
                  LKR {Number(order.totalFee || 0).toLocaleString("en-US")}
                </strong>
                <Link to={`/my-orders/${order._id}`} className="view-order-button">View Details</Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

export default MyOrders;
