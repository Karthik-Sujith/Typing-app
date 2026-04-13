import React from "react";
import { BarChart3, Keyboard } from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./Banner.css";

const Banner = () => {
  const navigate = useNavigate();

  return (
    <section className="hero" id="Banner">
      <div className="hero-left">
        <h1>
          Master the <br />
          <span className="gradient-text"><i>Precision</i></span> of <br />
          Keystrokes.
        </h1>

        <p>
          Designed for high-performance typing. Treat every sentence as a
          specimen. Track velocity, accuracy, and rhythm with surgical precision.
        </p>

        <div className="buttons">
          <button className="primary" onClick={() => navigate("/typing")}>
            START TYPING <Keyboard size={16} />
          </button>
          <button className="secondary" onClick={() => navigate("/history")}>
            VIEW RECORDS
          </button>
        </div>
      </div>

      <div className="hero-right">
        <div className="stats-card">
          <div className="stats-header">
            <span>QUICK STATS</span>
            <BarChart3 size={16} />
          </div>

          <div className="stats">
            <div>
              <h2 className="wpm">124</h2>
              <p>AVG WPM</p>
            </div>
            <div>
              <h2>99.2%</h2>
              <p>ACCURACY</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Banner;