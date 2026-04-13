import "./Footer.css";
import { Link } from "react-router-dom";

const Footer = () => {
  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <footer className="footer">

      <div className="footer-divider" />

      <div className="footer-inner">

        {/* Developer Info - Left */}
        <div className="footer-dev-block">
          <span className="footer-dev-label">Developed by</span>
          <span className="footer-dev-name">Karthik</span>
          <span className="footer-dev-role">Frontend Developer</span>
          <div className="footer-dev-links">
            <a href="https://github.com/Karthik-Sujith" target="_blank" rel="noopener noreferrer">GitHub</a>
            <span className="footer-dev-sep">·</span>
            <a href="https://www.linkedin.com/in/karthiksujith" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          </div>
        </div>

        {/* On This Page - scroll */}
        <div className="footer-links-group">
          <p className="footer-group-title">On This Page</p>
          <span onClick={() => scrollToSection("Header")}>Header</span>
          <span onClick={() => scrollToSection("Banner")}>Banner</span>
          <span onClick={() => scrollToSection("TypingDemo")}>Typing Demo</span>
          <span onClick={() => scrollToSection("Features")}>Features</span>
        </div>

        {/* Pages - route */}
        <div className="footer-links-group">
          <p className="footer-group-title">Pages</p>
          <Link to="/typing">Type</Link>
          <Link to="/history">History</Link>
        </div>

      </div>

      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Horologist. All rights reserved.</span>
        <span>Designed & Built by Karthik</span>
      </div>

    </footer>
  );
};

export default Footer;