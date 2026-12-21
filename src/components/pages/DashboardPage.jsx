import TaskCard from "../TaskCard";
import WeeklyStats from "../WeeklyStats";

export default function DashboardPage({
  name,
  tasks,
  today,
  stats,
  focusLog,
  onNavigate,
  taskHandlers,
}) {
  const { completed, pending, percentage } = stats;

  return (
    <>
      <section className="welcome-card">
        <div>
          <span className="eyebrow">YOUR PRODUCTIVITY SPACE ✨</span>

          <h1>
            Hey, {name}! <br />
            Ready to make today count?
          </h1>

          <p>Atur waktumu, selesaikan tugasmu, dan capai targetmu.</p>

          <button className="primary-btn" onClick={() => onNavigate("My Tasks")}>
            Explore My Tasks <span>→</span>
          </button>
        </div>

        <div className="welcome-art">✦</div>
      </section>

      <div className="section-heading">
        <div>
          <span className="eyebrow">YOUR OVERVIEW</span>
          <h2>Productivity overview</h2>
        </div>

        <span className="date-label">
          {today.toLocaleDateString("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </span>
      </div>

      <div className="stats-grid">
        <div className="stat-card stat-orange">
          <span className="stat-icon">📌</span>
          <p>Total Tasks</p>
          <h2>{tasks.length}</h2>
          <small>Semua tugas kamu</small>
        </div>

        <div className="stat-card stat-yellow">
          <span className="stat-icon">⏳</span>
          <p>In Progress</p>
          <h2>{pending}</h2>
          <small>Masih perlu diselesaikan</small>
        </div>

        <div className="stat-card stat-teal">
          <span className="stat-icon">✓</span>
          <p>Completed</p>
          <h2>{completed}</h2>
          <small>Tugas yang sudah selesai</small>
        </div>
      </div>

      <section className="panel productivity-panel">
        <div className="progress-heading">
          <div>
            <span className="eyebrow">KEEP IT UP ✨</span>
            <h3>Your productivity progress</h3>
            <p>Setiap tugas selesai adalah satu langkah maju.</p>
          </div>

          <div className="progress-percentage">{percentage}%</div>
        </div>

        <div
          className="progress-track-main"
          role="progressbar"
          aria-valuenow={percentage}
          aria-valuemin="0"
          aria-valuemax="100"
        >
          <div
            className="progress-fill-main"
            style={{ width: `${percentage}%` }}
          />
        </div>

        <div className="progress-footer">
          <span>✓ {completed} tugas selesai</span>
          <span>{pending} tugas tersisa</span>
        </div>

        <p className="progress-message">
          {tasks.length === 0
            ? "Tambahkan tugas pertamamu untuk mulai menghitung progres!"
            : percentage === 100
            ? "🎉 Semua tugas selesai! Kerja bagus!"
            : `Kamu sudah menyelesaikan ${percentage}% dari semua tugas. Semangat lanjut!`}
        </p>
      </section>

      <WeeklyStats tasks={tasks} focusLog={focusLog} />

      <div className="content-grid">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">KEEP IT MOVING</span>
              <h3>Recent tasks</h3>
            </div>

            <button className="text-btn" onClick={() => onNavigate("My Tasks")}>
              See all →
            </button>
          </div>

          {tasks.length ? (
            [...tasks]
              .reverse()
              .slice(0, 4)
              .map((task) => (
                <TaskCard key={task.id} task={task} {...taskHandlers} />
              ))
          ) : (
            <p className="empty-text">
              Belum ada tugas. Yuk, tambahkan tugas pertamamu!
            </p>
          )}
        </section>

        <section className="ai-promo">
          <span className="ai-sparkle">✦</span>
          <span className="eyebrow">YOUR STUDY COMPANION</span>
          <h2>Meet your AI study buddy.</h2>
          <p>Bantu susun rencana belajar dan atur prioritas kegiatanmu.</p>

          <button
            className="dark-btn"
            onClick={() => onNavigate("AI Study Planner")}
          >
            Discover AI <span>→</span>
          </button>
        </section>
      </div>
    </>
  );
}
