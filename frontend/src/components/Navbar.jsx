import { Link, NavLink } from "react-router-dom";
import { BookOpen, ShoppingCart, User } from "lucide-react";

function Navbar() {
  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        <BookOpen size={27} />
        <span>BookNest</span>
      </Link>

      <div className="nav-links">
        <NavLink to="/">Home</NavLink>
        <NavLink to="/books">Browse Books</NavLink>
        <NavLink to="/my-orders">My Rentals</NavLink>
      </div>

      <div className="nav-actions">
        <Link to="/cart" className="nav-icon">
          <ShoppingCart size={21} />
          <span>Cart</span>
        </Link>

        <Link to="/login" className="login-button">
          <User size={18} />
          Sign In
        </Link>
      </div>
    </nav>
  );
}

export default Navbar;
