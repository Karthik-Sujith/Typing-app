import React from "react";
import { Timer, Brain, TrendingUp } from "lucide-react";
import keyboardImg from "../../../assets/Typing app UI.png";
import "./Features.css";

const Features = () => {
  return (
    <section className="features" id="Features">

      <div className="feature-card atomic">
        <Timer className="feature-icon teal" />
        <h3>Detailed Results</h3>
        <p>
           Get in-depth insights into your typing performance with detailed reports on
    speed, accuracy, error patterns, and consistency after every session.
        </p>
      </div>

      <div className="feature-card focus">
        <Brain className="feature-icon pink" />
        <h3>Focus Mode</h3>
        <p>
          Zen-like interface designed to minimize cognitive load and maximize flow-state entry.
        </p>
      </div>

      <div className="feature-card progression">
        <TrendingUp className="feature-icon teal" />
        <h3>Progression</h3>
        <p>
        Visualize your improvement with detailed analytics, tracking your speed, accuracy, and consistency each time.        
          </p>
      </div>

      <div
        className="feature-card professional-card"
        style={{ backgroundImage: `url(${keyboardImg})` }}
      >
        <div className="overlay-content">
          <h3>Designed for Professionals</h3>
          <p>Built for developers, writers, and digital artisans.</p>
        </div>
      </div>

    </section>
  );
};

export default Features;