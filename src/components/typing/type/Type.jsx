import { useEffect, useReducer, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Chart, ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend, DoughnutController, BarController } from "chart.js";
import "./Type.css";

Chart.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend, DoughnutController, BarController);

/* ================= DATA ================= */

const WORDS = [
 "time","person","year","way","day","thing","man","world","life","hand",
  "part","child","eye","woman","place","work","week","case","point","government",
  "company","number","group","problem","fact","make","go","know","take","see",
  "come","think","look","want","give","use","find","tell","ask","seem","feel",
  "try","leave","call","good","new","first","last","long","great","little",
  "own","other","old","right","big","high","different","small","large",
  "next","early","young","important","few","public","bad","same","able","best",
  "better","certain","clear","full","special","easy","hard","strong","free","true",
  "whole","short","simple","quick","slow","late","bright","dark","happy",
  "sad","rich","poor","safe","dangerous","clean","dirty","hot","cold","warm",
  "cool","fast","heavy","light","open","closed","near","far","deep",
  "shallow","wide","narrow","thick","thin","sharp","soft","smooth","rough","sweet",
  "sour","bitter","salty","fresh","dry","wet","loud","quiet","busy","calm"
];

const NUMBERS = "0123456789";
const PUNCTUATION = ".,!?";

/* ================= TEXT GENERATION ================= */

const generateText = (mode, options = {}, count = 120) => {
  const base = Array.from({ length: count })
    .map(() => WORDS[Math.floor(Math.random() * WORDS.length)])
    .join(" ");

  if (mode === "normal") return base;

  return base
    .split("")
    .map((char) => {
      if (char === " ") return char;

      let letter = char;

      if (options.capital && Math.random() < 0.4) {
        letter = letter.toUpperCase();
      }

      const replacements = [];
      if (options.numbers) replacements.push("number");
      if (options.punctuation) replacements.push("punctuation");

      if (replacements.length && Math.random() < 0.25) {
        const pick = replacements[Math.floor(Math.random() * replacements.length)];
        if (pick === "number") return NUMBERS[Math.floor(Math.random() * NUMBERS.length)];
        if (pick === "punctuation") return PUNCTUATION[Math.floor(Math.random() * PUNCTUATION.length)];
      }

      return letter;
    })
    .join("");
};

/* ================= STATE ================= */

const initialState = {
  mode: "normal",
  options: { capital: false, numbers: false, punctuation: false },
  text: "",
  input: "",
  selectedTime: 60,
  timeLeft: 60,
  isRunning: false,
  showResult: false,
};

function reducer(state, action) {
  switch (action.type) {
    case "SET_MODE":
      return {
        ...state,
        mode: action.payload,
        text: generateText(action.payload, state.options),
        input: "",
        timeLeft: state.selectedTime,
        isRunning: false,
        showResult: false,
      };

    case "TOGGLE_OPTION": {
      const newOptions = {
        ...state.options,
        [action.payload]: !state.options[action.payload],
      };

      return {
        ...state,
        options: newOptions,
        text:
          state.mode === "custom"
            ? generateText("custom", newOptions)
            : state.text,
        input: "",
        timeLeft: state.selectedTime,
        isRunning: false,
        showResult: false,
      };
    }

    case "SELECT_TIME":
      return {
        ...state,
        selectedTime: action.payload,
        timeLeft: action.payload,
        text: generateText(state.mode, state.options),
        input: "",
        isRunning: false,
        showResult: false,
      };

    case "START":
      return { ...state, isRunning: true };

    case "TYPE":
      return { ...state, input: action.payload };

    case "TICK":
      return { ...state, timeLeft: state.timeLeft - 1 };

    case "END":
      return { ...state, isRunning: false, showResult: true };

    case "RESET":
      return {
        ...state,
        text: generateText(state.mode, state.options),
        input: "",
        timeLeft: state.selectedTime,
        isRunning: false,
        showResult: false,
      };

    default:
      return state;
  }
}

/* ================= RESULT CHARTS COMPONENT ================= */

function ResultCharts({ stats, selectedTime }) {
  const accuracyRef = useRef(null);
  const charBreakdownRef = useRef(null);
  const wpmGaugeRef = useRef(null);
  const accuracyChartInstance = useRef(null);
  const charChartInstance = useRef(null);
  const wpmChartInstance = useRef(null);

  const { wpm, accuracy, correct, incorrect, total } = stats;

  const getWpmLabel = (wpm) => {
    if (wpm >= 100) return { label: "Elite", color: "#a78bfa" };
    if (wpm >= 80) return { label: "Advanced", color: "#38bdf8" };
    if (wpm >= 60) return { label: "Proficient", color: "#34d399" };
    if (wpm >= 40) return { label: "Average", color: "#fbbf24" };
    return { label: "Beginner", color: "#f87171" };
  };

  const getAccuracyLabel = (acc) => {
    if (acc >= 98) return { label: "Perfect", color: "#34d399" };
    if (acc >= 95) return { label: "Excellent", color: "#38bdf8" };
    if (acc >= 90) return { label: "Good", color: "#fbbf24" };
    return { label: "Needs Work", color: "#f87171" };
  };

  const wpmInfo = getWpmLabel(wpm);
  const accInfo = getAccuracyLabel(accuracy);
  const cps = total > 0 ? (total / selectedTime).toFixed(2) : "0.00";
  const rawWpm = Math.round((total / 5) / (selectedTime / 60));

  useEffect(() => {
    if (accuracyChartInstance.current) accuracyChartInstance.current.destroy();
    if (charChartInstance.current) charChartInstance.current.destroy();
    if (wpmChartInstance.current) wpmChartInstance.current.destroy();

    if (accuracyRef.current) {
      accuracyChartInstance.current = new Chart(accuracyRef.current, {
        type: "doughnut",
        data: {
          labels: ["Correct", "Incorrect"],
          datasets: [{
            data: [correct, incorrect],
            backgroundColor: ["#38bdf8", "#f87171"],
            borderColor: ["#38bdf8", "#f87171"],
            borderWidth: 0,
            hoverOffset: 6,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: "72%",
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: (ctx) => ` ${ctx.label}: ${ctx.raw} chars`,
              },
            },
          },
        },
      });
    }

    if (charBreakdownRef.current) {
      charChartInstance.current = new Chart(charBreakdownRef.current, {
        type: "bar",
        data: {
          labels: ["Correct", "Incorrect", "Total Typed"],
          datasets: [{
            label: "Characters",
            data: [correct, incorrect, total],
            backgroundColor: ["#38bdf8", "#f87171", "#a78bfa"],
            borderRadius: 8,
            borderSkipped: false,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: (ctx) => ` ${ctx.raw} characters`,
              },
            },
          },
          scales: {
            x: {
              ticks: { color: "#94a3b8", font: { size: 12 } },
              grid: { display: false },
              border: { display: false },
            },
            y: {
              ticks: { color: "#94a3b8", font: { size: 12 } },
              grid: { color: "rgba(255,255,255,0.05)" },
              border: { display: false },
            },
          },
        },
      });
    }

    if (wpmGaugeRef.current) {
      const benchmarks = [
        { label: "You", value: wpm, color: wpmInfo.color },
        { label: "Beginner\n(20)", value: 20, color: "#475569" },
        { label: "Average\n(40)", value: 40, color: "#475569" },
        { label: "Proficient\n(60)", value: 60, color: "#475569" },
        { label: "Advanced\n(80)", value: 80, color: "#475569" },
        { label: "Elite\n(100)", value: 100, color: "#475569" },
      ];

      wpmChartInstance.current = new Chart(wpmGaugeRef.current, {
        type: "bar",
        data: {
          labels: benchmarks.map(b => b.label),
          datasets: [{
            label: "WPM",
            data: benchmarks.map(b => b.value),
            backgroundColor: benchmarks.map(b => b.color),
            borderRadius: 8,
            borderSkipped: false,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          indexAxis: "y",
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: (ctx) => ` ${ctx.raw} WPM`,
              },
            },
          },
          scales: {
            x: {
              ticks: { color: "#94a3b8", font: { size: 12 } },
              grid: { color: "rgba(255,255,255,0.05)" },
              border: { display: false },
              max: Math.max(wpm + 20, 120),
            },
            y: {
              ticks: { color: "#94a3b8", font: { size: 12 } },
              grid: { display: false },
              border: { display: false },
            },
          },
        },
      });
    }

    return () => {
      accuracyChartInstance.current?.destroy();
      charChartInstance.current?.destroy();
      wpmChartInstance.current?.destroy();
    };
  }, []);

  return (
    <div className="detailed-result">

      <div className="result-header">
        <h2>Test Results</h2>
        <p className="result-subtitle">{selectedTime}s test · {new Date().toLocaleTimeString()}</p>
      </div>

      <div className="result-pills">
        <div className="result-pill">
          <span className="pill-value" style={{ color: wpmInfo.color }}>{wpm}</span>
          <span className="pill-label">WPM</span>
          <span className="pill-badge" style={{ background: wpmInfo.color + "22", color: wpmInfo.color }}>{wpmInfo.label}</span>
        </div>
        <div className="result-pill">
          <span className="pill-value" style={{ color: accInfo.color }}>{accuracy}%</span>
          <span className="pill-label">Accuracy</span>
          <span className="pill-badge" style={{ background: accInfo.color + "22", color: accInfo.color }}>{accInfo.label}</span>
        </div>
        <div className="result-pill">
          <span className="pill-value" style={{ color: "#a78bfa" }}>{rawWpm}</span>
          <span className="pill-label">Raw WPM</span>
          <span className="pill-badge" style={{ background: "#a78bfa22", color: "#a78bfa" }}>unfiltered</span>
        </div>
        <div className="result-pill">
          <span className="pill-value" style={{ color: "#fbbf24" }}>{cps}</span>
          <span className="pill-label">Chars / sec</span>
          <span className="pill-badge" style={{ background: "#fbbf2422", color: "#fbbf24" }}>speed</span>
        </div>
      </div>

      <div className="charts-row">
        <div className="chart-card">
          <p className="chart-title">Character Accuracy</p>
          <div className="doughnut-wrap">
            <div className="doughnut-canvas-wrap">
              <canvas ref={accuracyRef}></canvas>
              <div className="doughnut-center">
                <span style={{ color: accInfo.color }}>{accuracy}%</span>
                <small>accuracy</small>
              </div>
            </div>
            <div className="doughnut-legend">
              <div className="legend-row">
                <span className="legend-dot" style={{ background: "#38bdf8" }}></span>
                <span className="legend-text">Correct</span>
                <span className="legend-val">{correct}</span>
              </div>
              <div className="legend-row">
                <span className="legend-dot" style={{ background: "#f87171" }}></span>
                <span className="legend-text">Incorrect</span>
                <span className="legend-val">{incorrect}</span>
              </div>
              <div className="legend-row" style={{ marginTop: 8, paddingTop: 8, borderTop: "1px solid rgba(255,255,255,0.07)" }}>
                <span className="legend-dot" style={{ background: "#475569" }}></span>
                <span className="legend-text">Total Typed</span>
                <span className="legend-val">{total}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="chart-card">
          <p className="chart-title">Character Breakdown</p>
          <div style={{ position: "relative", width: "100%", height: 200 }}>
            <canvas ref={charBreakdownRef}></canvas>
          </div>
        </div>
      </div>

      <div className="chart-card" style={{ marginTop: 16 }}>
        <p className="chart-title">Your WPM vs Benchmarks</p>
        <div style={{ position: "relative", width: "100%", height: 220 }}>
          <canvas ref={wpmGaugeRef}></canvas>
        </div>
      </div>

      <div className="extra-stats">
        <div className="extra-stat">
          <span className="extra-label">Time</span>
          <span className="extra-val">{selectedTime}s</span>
        </div>
        <div className="extra-stat">
          <span className="extra-label">Correct chars</span>
          <span className="extra-val" style={{ color: "#38bdf8" }}>{correct}</span>
        </div>
        <div className="extra-stat">
          <span className="extra-label">Incorrect chars</span>
          <span className="extra-val" style={{ color: "#f87171" }}>{incorrect}</span>
        </div>
        <div className="extra-stat">
          <span className="extra-label">Total typed</span>
          <span className="extra-val">{total}</span>
        </div>
        <div className="extra-stat">
          <span className="extra-label">Chars / sec</span>
          <span className="extra-val" style={{ color: "#fbbf24" }}>{cps}</span>
        </div>
        <div className="extra-stat">
          <span className="extra-label">Error rate</span>
          <span className="extra-val" style={{ color: "#f87171" }}>
            {total === 0 ? "0%" : Math.round((incorrect / total) * 100) + "%"}
          </span>
        </div>
      </div>

      <div style={{ textAlign: "center", marginTop: 28 }}>
        <p className="result-tip">
          {wpm >= 80
            ? "Outstanding performance! You're in the top tier of typists."
            : wpm >= 60
            ? "Great speed! Keep practicing to reach the advanced tier."
            : wpm >= 40
            ? "You're at an average level. Daily practice will boost your WPM fast."
            : "Keep going — consistency is the key to improving your typing speed."}
        </p>
      </div>

    </div>
  );
}

/* ================= MAIN COMPONENT ================= */

export default function Type() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { text, input, timeLeft, isRunning, mode, options, selectedTime, showResult } = state;

  const navigate = useNavigate();

  const inputRef = useRef(null);
  const intervalRef = useRef(null);
  const textContainerRef = useRef(null);
  const cursorRef = useRef(null);
  const statsRef = useRef({});

  // ── FIX: now saves correct, incorrect and total so History page shows real values ──
  const saveResult = (correct, incorrect, total, selectedTime) => {
    const minutes = selectedTime / 60;
    const wpm = Math.round((correct / 5) / minutes);
    const accuracy = total === 0 ? 0 : Math.round((correct / total) * 100);

    const newResult = {
      wpm,
      accuracy,
      correct,
      incorrect,
      total,
      date: new Date().toLocaleString(),
    };

    const prev = JSON.parse(localStorage.getItem("typingHistory")) || [];
    localStorage.setItem("typingHistory", JSON.stringify([newResult, ...prev]));
  };

  useEffect(() => {
    dispatch({ type: "SET_MODE", payload: "normal" });
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        dispatch({ type: "TICK" });
      }, 1000);
    }

    if (timeLeft === 0 && isRunning) {
      clearInterval(intervalRef.current);

      let correct = 0;
      let incorrect = 0;
      for (let i = 0; i < input.length; i++) {
        if (input[i] === text[i]) correct++;
        else incorrect++;
      }

      const total = input.length;
      const minutes = selectedTime / 60;

      statsRef.current = {
        correct,
        incorrect,
        total,
        wpm: Math.round((correct / 5) / minutes),
        accuracy: total === 0 ? 0 : Math.round((correct / total) * 100),
      };

      // ── FIX: pass incorrect as second argument ──
      saveResult(correct, incorrect, total, selectedTime);
      dispatch({ type: "END" });
    }

    return () => clearInterval(intervalRef.current);

  }, [isRunning, timeLeft]);

  useEffect(() => {
    if (cursorRef.current && textContainerRef.current) {
      const cursor = cursorRef.current;
      const container = textContainerRef.current;
      const lineHeight = cursor.offsetHeight * 1.6;
      const targetScrollTop = cursor.offsetTop - lineHeight;
      container.scrollTop = Math.max(0, targetScrollTop);
    }
  }, [input]);

  const handleChange = (e) => {
    if (showResult) return;
    if (!isRunning) dispatch({ type: "START" });

    if (e.target.value.length <= text.length) {
      dispatch({ type: "TYPE", payload: e.target.value });

      if (e.target.value.length === text.length) {
        clearInterval(intervalRef.current);

        let correct = 0;
        let incorrect = 0;
        for (let i = 0; i < e.target.value.length; i++) {
          if (e.target.value[i] === text[i]) correct++;
          else incorrect++;
        }

        const total = e.target.value.length;
        const minutes = selectedTime / 60;

        statsRef.current = {
          correct,
          incorrect,
          total,
          wpm: Math.round((correct / 5) / minutes),
          accuracy: total === 0 ? 0 : Math.round((correct / total) * 100),
        };

        // ── FIX: pass incorrect as second argument ──
        saveResult(correct, incorrect, total, selectedTime);
        dispatch({ type: "END" });
      }
    }
  };

  return (
    <div className="typing-home" onClick={() => inputRef.current?.focus()}>

      {/* ── Home button — fixed top left ── */}
      <button className="nav-home-btn" onClick={(e) => { e.stopPropagation(); navigate("/"); }}>
        <ArrowLeft size={14} /> Home
      </button>

      {/* ── History button — fixed top right ── */}
      <button className="nav-history-btn" onClick={(e) => { e.stopPropagation(); navigate("/history"); }}>
        History
      </button>

      {!isRunning && !showResult && (
        <header className="top-bar">
          <div className="control-pill">

            <div className="pill-section">
              <span className="label">mode</span>
              <button className={mode === "normal" ? "active" : ""} onClick={() => dispatch({ type: "SET_MODE", payload: "normal" })}>normal</button>
              <button className={mode === "custom" ? "active" : ""} onClick={() => dispatch({ type: "SET_MODE", payload: "custom" })}>custom</button>
            </div>

            <span className="divider" />

            <div className={`pill-section ${mode !== "custom" ? "disabled" : ""}`}>
              <span className="label">custom</span>
              <button className={options.capital ? "active" : ""} onClick={() => dispatch({ type: "TOGGLE_OPTION", payload: "capital" })}>capital</button>
              <button className={options.numbers ? "active" : ""} onClick={() => dispatch({ type: "TOGGLE_OPTION", payload: "numbers" })}>numbers</button>
              <button className={options.punctuation ? "active" : ""} onClick={() => dispatch({ type: "TOGGLE_OPTION", payload: "punctuation" })}>punctuation</button>
            </div>

            <span className="divider" />

            <div className="pill-section">
              <span className="label">time</span>
              {[15, 30, 45, 60].map(t => (
                <button key={t} className={selectedTime === t ? "active" : ""} onClick={() => dispatch({ type: "SELECT_TIME", payload: t })}>
                  {t}s
                </button>
              ))}
            </div>

          </div>
        </header>
      )}

      {!showResult && <div className="timer">{timeLeft}s</div>}

      {!showResult && (
        <div className="text-container" ref={textContainerRef}>
          <div className="text-box">
            {text.split("").map((char, i) => {
              let cls = "";
              let ref = null;

              if (i < input.length) cls = char === input[i] ? "correct" : "incorrect";
              else if (i === input.length) {
                cls = "cursor";
                ref = cursorRef;
              }

              return (
                <span key={i} className={cls} ref={ref}>
                  {char}
                </span>
              );
            })}
          </div>
        </div>
      )}

      {!showResult && (
        <input
          ref={inputRef}
          className="typing-input"
          value={input}
          onChange={handleChange}
        />
      )}

      {showResult && (
        <div className="result-page">
          <ResultCharts stats={statsRef.current} selectedTime={selectedTime} />
          <div className="result-action-row">
            <button className="restart-main-btn" onClick={() => dispatch({ type: "RESET" })}>
              Restart
            </button>
            <button className="view-history-btn" onClick={() => navigate("/history")}>
              View History
            </button>
          </div>
        </div>
      )}

    </div>
  );
}