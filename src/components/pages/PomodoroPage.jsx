import { pomodoroModes } from "../../data/constants";

const RING_RADIUS = 116;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export default function PomodoroPage({ pomodoro }) {
  const {
    mode,
    seconds,
    running,
    message,
    completedSessions,
    changeMode,
    start,
    pause,
    reset,
  } = pomodoro;

  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const formattedTime = `${String(minutes).padStart(2, "0")}:${String(
    secs
  ).padStart(2, "0")}`;

  const totalSeconds = pomodoroModes[mode];
  const progress = Math.min(
    100,
    Math.max(0, ((totalSeconds - seconds) / totalSeconds) * 100)
  );

  return (
    <>
      <div className="page-intro">
        <span className="eyebrow">FOCUS ON WHAT MATTERS</span>
        <h1>Pomodoro Timer 🍅</h1>
        <p>
          Kerjain satu hal dulu, satu-satu aja. Istirahat juga bagian dari produktif, kok.
        </p>
      </div>

      <section className="pomodoro-panel">
        <div className="pomodoro-label">
          <span className="eyebrow">YOUR FOCUS SESSION</span>
          <span className="pomodoro-status">
            {running ? "● TIMER RUNNING" : "● READY WHEN YOU ARE"}
          </span>
        </div>

        <div className="pomodoro-mode-selector">
          {Object.keys(pomodoroModes).map((m) => (
            <button
              key={m}
              className={`pomodoro-mode-btn ${mode === m ? "active" : ""}`}
              onClick={() => changeMode(m)}
            >
              {m}
            </button>
          ))}
        </div>

        <div className="pomodoro-clock">
          <svg className="pomodoro-ring" viewBox="0 0 260 260" aria-hidden="true">
            <circle
              className="pomodoro-ring-background"
              cx="130"
              cy="130"
              r={RING_RADIUS}
            />
            <circle
              className="pomodoro-ring-progress"
              cx="130"
              cy="130"
              r={RING_RADIUS}
              style={{
                strokeDasharray: `${RING_CIRCUMFERENCE}`,
                strokeDashoffset: `${RING_CIRCUMFERENCE * (1 - progress / 100)}`,
              }}
            />
          </svg>

          <div className="pomodoro-time">
            <span className="pomodoro-emoji">{mode === "Focus" ? "🍅" : "☕"}</span>
            <strong>{formattedTime}</strong>
            <small>{mode === "Focus" ? "Time to focus" : "Take a little break"}</small>
          </div>
        </div>

        <div className="pomodoro-controls">
          {!running ? (
            <button className="pomodoro-start-btn" onClick={start}>
              ▶ {seconds === 0 ? "Start Again" : "Start"}
            </button>
          ) : (
            <button className="pomodoro-start-btn" onClick={pause}>
              Ⅱ Pause
            </button>
          )}

          <button className="pomodoro-reset-btn" onClick={reset}>
            ↻ Reset
          </button>
        </div>

        {message && <div className="pomodoro-message">✨ {message}</div>}
      </section>

      <div className="pomodoro-info-grid">
        <div className="pomodoro-info-card">
          <span>🍅</span>
          <div>
            <strong>25 minutes</strong>
            <p>Focus session</p>
          </div>
        </div>

        <div className="pomodoro-info-card">
          <span>☕</span>
          <div>
            <strong>5 minutes</strong>
            <p>Short break</p>
          </div>
        </div>

        <div className="pomodoro-info-card">
          <span>🌿</span>
          <div>
            <strong>15 minutes</strong>
            <p>Long break</p>
          </div>
        </div>
      </div>

      <section className="panel pomodoro-session-panel">
        <span className="eyebrow">YOUR ACHIEVEMENT</span>
        <h3>Focus sessions completed</h3>

        <div className="session-count">
          <span>🏆</span>
          <strong>{completedSessions}</strong>
          <small>sessions</small>
        </div>

        <p>Setiap sesi fokus yang selesai adalah progres. Terus semangat!</p>

        <p className="pomodoro-cycle-note">
          Setelah 4 sesi fokus, kamu akan mendapatkan long break.
        </p>
      </section>
    </>
  );
}
