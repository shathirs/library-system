import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, BookOpen, CalendarDays, Clock, Package, CheckCircle } from "lucide-react";
import api from "../services/api";

function OrderDetails() {
  const { orderId } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/orders/${orderId}`);
        setOrder(response.data.order);
      } catch (err) {
        console.error("Order details error:", err);

        setError(
          err.response?.data?.message ||
          "Unable to retrieve order details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId]);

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
      <main className="orders-page">
        <p className="orders-message">Loading order details...</p>
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="orders-page">
        <div className="orders-message">
          <p>{error || "Order not found."}</p>
          <Link to="/my-orders" className="orders-browse-button">
            Back to My Rentals
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="order-details-page">
      <div className="order-details-container">

        <Link to="/my-orders" className="back-orders-link">
          <ArrowLeft size={18} />
          Back to My Rentals
        </Link>

        <section className="order-details-heading">
          <span className="section-label">RENTAL INFORMATION</span>
          <h1>Order Details</h1>
          <p>Complete information about your book rental.</p>
        </section>

        <section className="order-details-card">

          <div className="order-details-header">
            <div>
              <span>ORDER ID</span>
              <h2>{order._id}</h2>
            </div>

            <span className={`order-status ${
              order.status === "Returned" ? "returned" : "borrowed"
            }`}>
              {order.status}
            </span>
          </div>

          <div className="order-details-dates">
            <div>
              <CalendarDays size={21} />
              <div>
                <span>Rental Date</span>
                <strong>{formatDate(order.orderDate)}</strong>
              </div>
            </div>

            <div>
              <Clock size={21} />
              <div>
                <span>Due Date</span>
                <strong>{formatDate(order.dueDate)}</strong>
              </div>
            </div>
          </div>

          <div className="order-details-books">
            <h2>
              <BookOpen size={21} />
              Rented Books
            </h2>

            {order.items?.map((item) => (
              <div className="order-details-book" key={item._id}>
                <div className="order-details-book-icon">
                  <Package size={25} />
                </div>

                <div className="order-details-book-info">
                  <h3>
                    {item.book?.title || "Book no longer available"}
                  </h3>
                  <p>{item.book?.author || "Unknown author"}</p>
                  <span>
                    Format: {item.format} · Quantity: {item.quantity}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="order-details-payment">
            <h2>Rental Summary</h2>

            <div>
              <span>Rental Fee</span>
              <strong>
                LKR {Number(order.rentalFee || 0).toLocaleString("en-US")}
              </strong>
            </div>

            <div>
              <span>Deposit</span>
              <strong>
                LKR {Number(order.deposit || 0).toLocaleString("en-US")}
              </strong>
            </div>

            <div className="order-details-total">
              <span>Total Amount</span>
              <strong>
                LKR {Number(order.totalFee || 0).toLocaleString("en-US")}
              </strong>
            </div>
          </div>

          <div className="order-details-note">
            <CheckCircle size={20} />
            <span>Your rental order has been recorded successfully.</span>
          </div>

        </section>
      </div>
    </main>
  );
}

export default OrderDetails;
