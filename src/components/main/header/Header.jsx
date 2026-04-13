import React, { useState, useRef, useEffect } from "react";
import { BarChart3, User } from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./Header.css";

const Header = () => {
  const navigate = useNavigate();
  const [showCard, setShowCard] = useState(false);
  const cardRef = useRef(null);

  // Close card when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (cardRef.current && !cardRef.current.contains(e.target)) {
        setShowCard(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="header" id="Header">
      <div className="logo">HOROLOGIST</div>


      <div className="icons">
        <BarChart3 size={18} onClick={() => navigate("/history")} />

        <div className="user-wrapper" ref={cardRef}>
          <User size={18} onClick={() => setShowCard((prev) => !prev)} />

          {showCard && (
            <div className="dev-card">
              <div className="dev-card-top">
                <div className="dev-avatar">K</div>
                <div>
                  <p className="dev-card-label">Developed by</p>
                <p className="dev-card-name">Karthik Sujith</p>
                  <p className="dev-card-role">Frontend Developer</p>
                </div>
              </div>
              <div className="dev-card-buttons">
                <a
                  href="https://www.linkedin.com/in/karthiksujith"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="dev-btn linkedin"
                >
                  LinkedIn
                </a>
                <a
                  href="https://github.com/Karthik-Sujith"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="dev-btn github"
                >
                  GitHub
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;