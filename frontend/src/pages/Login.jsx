import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookOpen, Mail, Lock } from "lucide-react";
import api from "../services/api";
import { getGuestCart, saveGuestCart} from "../services/guestCart";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      // login user
      const response = await api.post("/auth/login", formData);

      const token = response.data.token;

      if (!token) {
        setError("Login successful, but no authentication token was received.");
        return;
      }

      // Store JWT token
      localStorage.setItem("token", token);

      // Get guest cart items
      let guestItems = getGuestCart();

      for (const item of guestItems) {
        try {
            await api.post("/cart", {
                bookId: item.book._id,
                format: item.format,
                quantity: item.quantity
            });

            // Remove transferred items from guest cart
            guestItems = guestItems.filter(
                (guestItem) => guestItem._id !== item._id
            );

            saveGuestCart(guestItems);
        } catch (mergeError) {
            console.error("Guest cart merge error:", mergeError);

            localStorage.removeItem("token");

            setError(
                mergeError.response?.data?.message || "Login succeeded, but some guest cart items could not be transferred. Please try logging in again."
            );

            return;
        }
      }

      // Redirect after successful login
      if (guestItems.length > 0) {
        navigate("/cart");
      } else {
        navigate("/my-orders");
      }
    } catch (err) {
      console.error("Login error:", err);

      setError(
        err.response?.data?.message || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-card">
        <Link to="/" className="auth-logo">
          <BookOpen size={30} />
          <span>BookNest</span>
        </Link>

        <h1>Welcome Back</h1>
        <p className="auth-description">
          Sign in to continue your reading journey.
        </p>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <label htmlFor="email">Email Address</label>
          <div className="auth-input-wrapper">
            <Mail size={19} />
            <input
              type="email"
              id="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <label htmlFor="password">Password</label>
          <div className="auth-input-wrapper">
            <Lock size={19} />
            <input
              type="password"
              id="password"
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" className="auth-submit-button" disabled={loading}>
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account? <Link to="/register">Create Account</Link>
        </p>
      </div>
    </main>
  );
}

export default Login;
