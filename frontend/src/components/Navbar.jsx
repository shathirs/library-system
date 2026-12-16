import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { BookOpen, ShoppingCart, User, LogOut } from "lucide-react";

function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();

  const [isLoggedIn, setIsLoggedIn] = useState(
    Boolean(localStorage.getItem("token"))
  );

  // Update login status when the user navigates between pages.
  useEffect(() => {
    setIsLoggedIn(Boolean(localStorage.getItem("token")));
  }, [location.pathname]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    navigate("/");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        <BookOpen size={27} />
        <span>BookNest</span>
      </Link>

      <div className="nav-links">
        <NavLink to="/">Home</NavLink>
        <NavLink to="/books">Browse Books</NavLink>

        {isLoggedIn && (
          <NavLink to="/my-orders">My Rentals</NavLink>
        )}
      </div>

      <div className="nav-actions">
        <Link to="/cart" className="nav-icon">
          <ShoppingCart size={21} />
          <span>Cart</span>
        </Link>

        {isLoggedIn ? (
          <button
            type="button"
            className="login-button"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            Logout
          </button>
        ) : (
          <>
            <Link to="/login" className="login-button">
              <User size={18} />
              Sign In
            </Link>

            <Link to="/register" className="register-nav-button">
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
