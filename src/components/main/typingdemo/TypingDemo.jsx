import React, { useEffect, useState } from "react";
import "./TypingDemo.css";

const sentences = [
  "the digital horologist treats every keystroke as a data point",
  "Precision Typing Demands Focus And Discipline Every Single Day",
  "your wpm score hit 124 after just 7 days of practice in 2024",
  "speed@peak! accuracy#1 — unlock 100% flow-state & zero errors",
  " Fast! 99% accuracy — Type 120wpm & BEAT your PB.",
];

const TIMER_START = 15;

const TypingDemo = () => {
  const [sentenceIndex, setSentenceIndex] = useState(0);
  const [index, setIndex] = useState(0);
  const [time, setTime] = useState(TIMER_START);

  const currentSentence = sentences[sentenceIndex];

  // Typing animation — when done, move to next sentence after short pause
  useEffect(() => {
    setIndex(0);
    const typingInterval = setInterval(() => {
      setIndex((prev) => {
        if (prev < currentSentence.length) return prev + 1;
        clearInterval(typingInterval);
        setTimeout(() => {
          setSentenceIndex((s) => (s + 1) % sentences.length);
        }, 600);
        return prev;
      });
    }, 80);
    return () => clearInterval(typingInterval);
  }, [sentenceIndex]);

  // Timer — resets every time sentence changes
  useEffect(() => {
    setTime(TIMER_START);
    const timerInterval = setInterval(() => {
      setTime((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timerInterval);
  }, [sentenceIndex]);

  return (
    <section className="typing-section" id="TypingDemo">
      <div className="typing-box">

        <p className="typing-text">
          {currentSentence.split("").map((char, i) => {
            if (i === index) {
              return <span key={i} className="current">{char}</span>;
            }
            return (
              <span key={i} className={i < index ? "typed" : "untyped"}>
                {char}
              </span>
            );
          })}
        </p>

        <div className="typing-bottom">
          <div className="progress-bar">
            <div
              className="progress"
              style={{ width: `${(index / currentSentence.length) * 100}%` }}
            />
          </div>
          <span className="timer">
            00:{time.toString().padStart(2, "0")}
          </span>
        </div>

      </div>
    </section>
  );
};

export default TypingDemo;