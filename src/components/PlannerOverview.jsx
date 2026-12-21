import { getLocalDateString } from "../utils/dateUtils";
import { parseTimeRange } from "../utils/timeUtils";

const startOf = (t) => parseTimeRange(t.time).start || "99:99";

function countClashes(tasks, today) {
  const timed = tasks.filter((t) => !t.done && t.deadline >= today && parseTimeRange(t.time).start);
  return timed.reduce((total, a, i) => {
    const x = parseTimeRange(a.time);
    return total + timed.slice(i + 1).filter((b) => {
      const y = parseTimeRange(b.time);
      return a.deadline === b.deadline && x.start < y.end && y.start < x.end;
    }).length;
  }, 0);
}

export function PlannerStats({ tasks, onAsk }) {
  const today = getLocalDateString();
  const open = tasks.filter((t) => !t.done);
  const cards = [
    ["stat-orange", "⚠️", "Tugas telat", open.filter((t) => t.deadline && t.deadline < today).length,
      "Atur ulang jadwal tugasku yang telat"],
    ["stat-yellow", "📅", "Deadline hari ini", open.filter((t) => t.deadline === today).length,
      "Atur jadwal hari ini"],
    ["stat-teal", "⏱️", "Jadwal bentrok", countClashes(tasks, today),
      "Cek jadwal yang bentrok"],
  ];

  return (
    <div className="stats-grid planner-stats">
      {cards.map(([color, icon, label, value, question]) => (
        <button type="button" className={`stat-card ${color}`} key={label} onClick={() => onAsk(question)}>
          <span className="stat-icon">{icon}</span>
          <p>{label}</p>
          <h2>{value}</h2>
          <small>Klik untuk tanya Wizzy</small>
        </button>
      ))}
    </div>
  );
}

export function TodaySchedule({ tasks }) {
  const today = getLocalDateString();
  const list = tasks
    .filter((t) => t.deadline === today)
    .sort((a, b) => startOf(a).localeCompare(startOf(b)));

  return (
    <section className="panel today-schedule">
      <h3>Jadwal hari ini</h3>
      {list.length ? (
        list.map((t) => (
          <div className={`today-item${t.done ? " is-done" : ""}`} key={t.id}>
            <span className="today-time">{t.time}</span>
            <strong>{t.title}</strong>
            <small>{t.done ? "Selesai" : t.tag}</small>
          </div>
        ))
      ) : (
        <p className="empty-text">Belum ada jadwal untuk hari ini.</p>
      )}
    </section>
  );
}
