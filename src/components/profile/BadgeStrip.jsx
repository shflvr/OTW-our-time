import { BADGES } from "../../utils/profileStats";
import "../progress/ProgressInsights.css";

export default function BadgeStrip({ unlocked, onNavigate }) {
  const earned = BADGES.filter((b) => unlocked[b.id]);
  return (
    <section className="panel insight-card">
      <div className="insight-head">
        <h3>Badge kamu</h3>
        <button type="button" className="text-btn" onClick={() => onNavigate("My Tasks")}>
          Lihat semua →
        </button>
      </div>
      {earned.length ? (
        <div className="badge-strip">
          {earned.map((b) => (
            <span className="badge-strip-item" key={b.id} title={b.title}>{b.icon}</span>
          ))}
        </div>
      ) : (
        <p className="badge-strip-empty">Belum ada badge. Selesaikan satu sesi fokus atau tugas!</p>
      )}
      <p className="insight-sub">{earned.length}/{BADGES.length} terbuka</p>
    </section>
  );
}
