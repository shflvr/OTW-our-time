import { useState } from "react";
import { SESSION_MINUTES, getBadges, getHeatmap, getProfileTotals } from "../../utils/profileStats";
import "./ProgressInsights.css";

function StatCards({ totals }) {
  const items = [
    { icon: "🍅", value: totals.totalSessions, label: "Sesi fokus" },
    { icon: "✅", value: totals.tasksDone, label: "Tugas selesai" },
    { icon: "🔥", value: totals.streak, label: "Hari beruntun" },
  ];
  return (
    <div className="progress-stats">
      {items.map((it) => (
        <div className="panel progress-stat" key={it.label}>
          <span className="progress-stat-icon" aria-hidden="true">{it.icon}</span>
          <strong>{it.value}</strong>
          <small>{it.label}</small>
        </div>
      ))}
    </div>
  );
}

function Badges({ badges }) {
  const unlocked = badges.filter((b) => b.unlocked).length;
  return (
    <section className="panel insight-card">
      <div className="insight-head">
        <h3>Koleksi badge</h3>
        <span className="insight-count">{unlocked}/{badges.length} terbuka</span>
      </div>
      <div className="badge-grid">
        {badges.map((b) => (
          <div
            className={`badge-item ${b.unlocked ? "unlocked" : "locked"}`}
            key={b.id}
            title={b.since ? `${b.desc} (terbuka ${b.since})` : b.desc}
          >
            <span className="badge-icon" aria-hidden="true">{b.icon}</span>
            <strong>{b.title}</strong>
            <small>{b.unlocked ? "Terbuka ✓" : `${b.current}/${b.target}`}</small>
          </div>
        ))}
      </div>
    </section>
  );
}

function Heatmap({ focusLog }) {
  const { columns, bestDay, dayNames } = getHeatmap(focusLog, 12);
  const [selected, setSelected] = useState(null);

  const detail = selected
    ? `${new Date(`${selected.date}T12:00:00`).toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
      })}: ${selected.minutes} menit fokus (${Math.floor(selected.minutes / SESSION_MINUTES)} sesi)`
    : "Ketuk sebuah kotak untuk melihat detail harinya.";

  return (
    <section className="panel insight-card">
      <div className="insight-head">
        <h3>Heatmap fokus</h3>
        <span className="insight-count">
          {bestDay ? `Paling rajin: ${bestDay}` : "12 minggu terakhir"}
        </span>
      </div>

      <div className="heatmap-scroll">
        <div className="heatmap" role="img" aria-label="Heatmap menit fokus 12 minggu terakhir">
          <div className="heatmap-days" aria-hidden="true">
            {dayNames.map((d, i) => (
              <span key={d}>{i % 2 === 0 ? d.slice(0, 3) : ""}</span>
            ))}
          </div>
          {columns.map((week, w) => (
            <div className="heatmap-col" key={w}>
              {week.map((c) => (
                <span
                  key={c.date}
                  className={`heat-cell level-${c.level} ${c.future ? "future" : ""} ${c.isToday ? "today" : ""} ${
                    selected?.date === c.date ? "selected" : ""
                  }`}
                  title={c.future ? "" : `${c.date}: ${c.minutes} menit fokus`}
                  onClick={() => !c.future && setSelected(c)}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      <p className="heatmap-detail" role="status">{detail}</p>

      <div className="heatmap-legend" aria-hidden="true">
        <small>Sedikit</small>
        {[0, 1, 2, 3, 4].map((l) => (
          <span key={l} className={`heat-cell level-${l}`} />
        ))}
        <small>Banyak</small>
      </div>
    </section>
  );
}

export default function ProgressInsights({ tasks, focusLog, unlocked }) {
  const totals = getProfileTotals(tasks, focusLog);

  return (
    <>
      <StatCards totals={totals} />
      <Badges badges={getBadges(totals, unlocked)} />
      <Heatmap focusLog={focusLog} />
    </>
  );
}
