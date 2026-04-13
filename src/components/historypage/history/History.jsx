import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Chart, LineElement, PointElement, LinearScale, CategoryScale, Tooltip, Filler, LineController } from "chart.js";
import "./History.css";

Chart.register(LineElement, PointElement, LinearScale, CategoryScale, Tooltip, Filler, LineController);


const getBadge = (wpm) => {
  if (wpm >= 100) return { label: "Elite", cls: "badge-elite" };
  if (wpm >= 80)  return { label: "Advanced", cls: "badge-advanced" };
  if (wpm >= 60)  return { label: "Proficient", cls: "badge-proficient" };
  if (wpm >= 40)  return { label: "Average", cls: "badge-average" };
  return           { label: "Beginner", cls: "badge-beginner" };
};

const getAccuracyColor = (acc) => {
  if (acc >= 98) return "#34d399";
  if (acc >= 95) return "#38bdf8";
  if (acc >= 90) return "#fbbf24";
  return "#f87171";
};



function Sparkline({ data, color }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current || data.length < 2) return;
    if (chartRef.current) chartRef.current.destroy();

    chartRef.current = new Chart(canvasRef.current, {
      type: "line",
      data: {
        labels: data.map((_, i) => i),
        datasets: [{
          data,
          borderColor: color,
          borderWidth: 2,
          pointRadius: 0,
          tension: 0.4,
          fill: true,
          backgroundColor: color + "18",
        }],
      },
      options: {
        responsive: false,
        animation: false,
        plugins: { legend: { display: false }, tooltip: { enabled: false } },
        scales: {
          x: { display: false },
          y: { display: false },
        },
      },
    });

    return () => chartRef.current?.destroy();
  }, [data, color]);

  if (data.length < 2) return <span className="sparkline-empty">—</span>;

  return <canvas ref={canvasRef} width={80} height={32} />;
}

/* ================= TREND CHART ================= */

function TrendChart({ history }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  const reversed = [...history].reverse();
  const labels = reversed.map((_, i) => `#${i + 1}`);
  const wpmData = reversed.map(h => h.wpm);
  const accData = reversed.map(h => h.accuracy);

  useEffect(() => {
    if (!canvasRef.current) return;
    if (chartRef.current) chartRef.current.destroy();

    chartRef.current = new Chart(canvasRef.current, {
      type: "line",
      data: {
        labels,
        datasets: [
          {
            label: "WPM",
            data: wpmData,
            borderColor: "#38bdf8",
            backgroundColor: "#38bdf808",
            borderWidth: 2,
            pointRadius: 4,
            pointBackgroundColor: "#38bdf8",
            pointBorderColor: "#020617",
            pointBorderWidth: 2,
            tension: 0.35,
            fill: true,
            yAxisID: "y",
          },
          {
            label: "Accuracy %",
            data: accData,
            borderColor: "#a78bfa",
            backgroundColor: "#a78bfa08",
            borderWidth: 2,
            pointRadius: 4,
            pointBackgroundColor: "#a78bfa",
            pointBorderColor: "#020617",
            pointBorderWidth: 2,
            tension: 0.35,
            fill: true,
            yAxisID: "y1",
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "#0f172a",
            borderColor: "rgba(255,255,255,0.08)",
            borderWidth: 1,
            titleColor: "#94a3b8",
            bodyColor: "#cbd5f5",
            padding: 10,
            callbacks: {
              label: (ctx) =>
                ctx.datasetIndex === 0
                  ? ` WPM: ${ctx.raw}`
                  : ` Accuracy: ${ctx.raw}%`,
            },
          },
        },
        scales: {
          x: {
            ticks: { color: "#475569", font: { size: 11 } },
            grid: { color: "rgba(255,255,255,0.04)" },
            border: { display: false },
          },
          y: {
            position: "left",
            ticks: { color: "#38bdf8", font: { size: 11 } },
            grid: { color: "rgba(255,255,255,0.04)" },
            border: { display: false },
            title: { display: true, text: "WPM", color: "#38bdf8", font: { size: 11 } },
          },
          y1: {
            position: "right",
            ticks: { color: "#a78bfa", font: { size: 11 }, callback: (v) => v + "%" },
            grid: { display: false },
            border: { display: false },
            title: { display: true, text: "Accuracy", color: "#a78bfa", font: { size: 11 } },
            min: 0,
            max: 100,
          },
        },
      },
    });

    return () => chartRef.current?.destroy();
  }, [history]);

  return (
    <div style={{ position: "relative", width: "100%", height: 240 }}>
      <canvas ref={canvasRef} />
    </div>
  );
}

/* ================= MAIN COMPONENT ================= */

export default function History() {
  const [history, setHistory] = useState([]);
  const [sortBy, setSortBy] = useState("date");
  const [filterMin, setFilterMin] = useState(0);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("typingHistory")) || [];
    setHistory(data);
  }, []);

  const sorted = [...history]
    .filter(h => h.wpm >= filterMin)
    .sort((a, b) => {
      if (sortBy === "wpm") return b.wpm - a.wpm;
      if (sortBy === "accuracy") return b.accuracy - a.accuracy;
      return 0; // date order = insertion order (newest first)
    });

  const bestWpm = history.length ? Math.max(...history.map(h => h.wpm)) : 0;
  const avgWpm = history.length ? Math.round(history.reduce((s, h) => s + h.wpm, 0) / history.length) : 0;
  const avgAcc = history.length ? Math.round(history.reduce((s, h) => s + h.accuracy, 0) / history.length) : 0;
  const totalTests = history.length;

  const wpmTrend = [...history].reverse().map(h => h.wpm);
  const accTrend = [...history].reverse().map(h => h.accuracy);

  const handleClear = () => {
    localStorage.removeItem("typingHistory");
    setHistory([]);
    setShowClearConfirm(false);
  };

  return (
    <div className="history-page">

    
      <div className="history-header">
        <div>
        <button className="back-btn" onClick={() => navigate("/")}>
  <ArrowLeft size={14} /> Home
</button>
          <h1 className="history-title">Test History</h1>
          <p className="history-sub">{totalTests} test{totalTests !== 1 ? "s" : ""} recorded</p>
        </div>
        {history.length > 0 && (
          <button
            className="clear-btn"
            onClick={() => setShowClearConfirm(true)}
          >
            Clear All
          </button>
        )}
      </div>

      {/* ── Clear confirm ── */}
      {showClearConfirm && (
        <div className="confirm-bar">
          <span>Are you sure? This cannot be undone.</span>
          <div className="confirm-actions">
            <button className="confirm-yes" onClick={handleClear}>Clear</button>
            <button className="confirm-no" onClick={() => setShowClearConfirm(false)}>Cancel</button>
          </div>
        </div>
      )}

      {history.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">⌨</div>
          <p className="empty-title">No tests yet</p>
          <p className="empty-sub">Complete a typing test and your results will appear here.</p>
        </div>
      ) : (
        <>
          {/* ── Summary stats ── */}
          <div className="summary-grid">
            <div className="summary-card">
              <span className="summary-label">Best WPM</span>
              <span className="summary-value" style={{ color: "#38bdf8" }}>{bestWpm}</span>
              <Sparkline data={wpmTrend} color="#38bdf8" />
            </div>
            <div className="summary-card">
              <span className="summary-label">Avg WPM</span>
              <span className="summary-value" style={{ color: "#a78bfa" }}>{avgWpm}</span>
              <Sparkline data={wpmTrend} color="#a78bfa" />
            </div>
            <div className="summary-card">
              <span className="summary-label">Avg Accuracy</span>
              <span className="summary-value" style={{ color: "#34d399" }}>{avgAcc}%</span>
              <Sparkline data={accTrend} color="#34d399" />
            </div>
            <div className="summary-card">
              <span className="summary-label">Tests Taken</span>
              <span className="summary-value" style={{ color: "#fbbf24" }}>{totalTests}</span>
              <span className="summary-hint">all time</span>
            </div>
          </div>

          {/* ── Trend chart ── */}
          {history.length >= 2 && (
            <div className="trend-card">
              <div className="trend-header">
                <p className="section-label">Progress Over Time</p>
                <div className="trend-legend">
                  <span className="legend-dot-inline" style={{ background: "#38bdf8" }} />
                  <span>WPM</span>
                  <span className="legend-dot-inline" style={{ background: "#a78bfa" }} />
                  <span>Accuracy</span>
                </div>
              </div>
              <TrendChart history={history} />
            </div>
          )}

          {/* ── Controls ── */}
          <div className="list-controls">
            <p className="section-label">All Tests</p>
            <div className="controls-right">
              <span className="control-label">Sort by</span>
              <div className="sort-pills">
                {["date", "wpm", "accuracy"].map(s => (
                  <button
                    key={s}
                    className={`sort-pill ${sortBy === s ? "active" : ""}`}
                    onClick={() => setSortBy(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* ── Table ── */}
          <div className="history-table-wrap">
            <table className="history-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Date</th>
                  <th>WPM</th>
                  <th>Accuracy</th>
                  <th>Correct</th>
                  <th>Incorrect</th>
                  <th>Total</th>
                  <th>Rank</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((entry, i) => {
                  const badge = getBadge(entry.wpm);
                  const accColor = getAccuracyColor(entry.accuracy);
                  const isBest = entry.wpm === bestWpm;
                  return (
                    <tr key={i} className={isBest ? "row-best" : ""}>
                      <td className="td-index">{i + 1}</td>
                      <td className="td-date">{entry.date}</td>
                      <td className="td-wpm" style={{ color: "#38bdf8" }}>{entry.wpm}</td>
                      <td className="td-acc" style={{ color: accColor }}>{entry.accuracy}%</td>
                      <td className="td-correct">{entry.correct ?? "—"}</td>
                      <td className="td-incorrect">{entry.incorrect ?? "—"}</td>
                      <td className="td-total">{entry.total ?? "—"}</td>
                      <td>
                        <span className={`badge ${badge.cls}`}>{badge.label}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}