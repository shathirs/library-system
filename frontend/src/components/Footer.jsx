import { BookOpen } from "lucide-react";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-brand">
        <BookOpen size={25} />
        <h2>BookNest</h2>
      </div>

      <p>
        Discover your next favourite book and enjoy reading
        with our simple book rental service.
      </p>

      <div className="footer-bottom">
        © 2026 BookNest. All rights reserved.
      </div>
    </footer>
  );
}

export default Footer;
