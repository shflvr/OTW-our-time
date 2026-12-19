import { getLastDays, getDailyStats, getStreak } from "../utils/statsUtils";
import "./WeeklyStats.css";

export default function WeeklyStats({ tasks, focusLog }) {
  const days = getDailyStats(tasks, focusLog, getLastDays(7));
  const streak = getStreak(tasks, focusLog);
  const totalFocus = days.reduce((sum, d) => sum + d.focusMinutes, 0);
  const totalDone = days.reduce((sum, d) => sum + d.tasksDone, 0);
  const maxFocus = Math.max(30, ...days.map((d) => d.focusMinutes));

  return (
    <section className="panel weekly-stats">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">7 HARI TERAKHIR</span>
          <h3>Statistik fokus</h3>
        </div>
        <span className="streak-badge">
          {streak > 0 ? `🔥 ${streak} hari beruntun` : "Mulai streak hari ini!"}
        </span>
      </div>

      <div className="weekly-summary">
        <div>
          <strong>{totalFocus}</strong>
          <small>menit fokus</small>
        </div>
        <div>
          <strong>{totalDone}</strong>
          <small>tugas kelar</small>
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