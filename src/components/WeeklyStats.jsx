import { getLastDays, getDailyStats } from "../utils/statsUtils";
import "./WeeklyStats.css";

export default function WeeklyStats({ tasks, focusLog, onNavigate }) {
  const days = getDailyStats(tasks, focusLog, getLastDays(7));
  const totalFocus = days.reduce((sum, d) => sum + d.focusMinutes, 0);
  const maxFocus = Math.max(30, ...days.map((d) => d.focusMinutes));

  return (
    <section className="panel weekly-stats">
      <div className="panel-heading">
        <div>
          <h3>Statistik fokus</h3>
        </div>
        <button type="button" className="text-btn" onClick={() => onNavigate("My Tasks")}>
          Lihat pencapaian →
        </button>
      </div>

      <div className="weekly-summary">
        <div>
          <strong>{totalFocus}</strong>
          <small>menit fokus</small>
        </div>
      </div>

      <div className="weekly-chart" role="img" aria-label="Grafik menit fokus 7 hari terakhir">
        {days.map((d) => (
          <div className={`weekly-bar-col ${d.isToday ? "today" : ""}`} key={d.date}>
            <small>{d.focusMinutes ? `${d.focusMinutes}m` : ""}</small>
            <div className="weekly-bar-track">
              <div
                className="weekly-bar"
                style={{ height: `${(d.focusMinutes / maxFocus) * 100}%` }}
              />
            </div>
            <span>{d.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}