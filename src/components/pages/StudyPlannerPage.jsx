export default function StudyPlannerPage({ planner, totalTasks, pendingTasks }) {
  const {
    studyPlan,
    generated,
    stale,
    startTime,
    setStartTime,
    duration,
    setDuration,
    goal,
    setGoal,
    loading,
    source,
    statusNote,
    pendingActions,
    auditLog,
    generate,
    decideProposal,
  } = planner;

  const highPriority = studyPlan.filter((task) => task.priority === "High").length;

  return (
    <>
      <div className="page-intro">
        <span className="eyebrow">SMARTER STUDY, BETTER RESULTS ✨</span>
        <h1>AI Study Planner</h1>
        <p>
          Bikin jadwal belajar otomatis dari daftar tugasmu. Kamu tinggal cek dulu sebelum dijalankan.
        </p>
      </div>

      <section className="ai-planner-hero">
        <div>
          <span className="ai-planner-sparkle">✦</span>
          <span className="eyebrow">
            {source === "node-api" ? "TERHUBUNG" : "MODE LOKAL"}
          </span>
          <h2>Let&apos;s organize your study time!</h2>
          <p>
            OTWIZE bakal nyusun urutan belajar dari deadline mu, dan nanya dulu sebelum ngubah tugas atau jalanin timer.
          </p>
          {statusNote && <p className="helper-text">{statusNote}</p>}
        </div>

        <div className="ai-planner-art">✧</div>
      </section>

      <section className="panel ai-planner-settings">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">PERSONALIZE YOUR PLAN</span>
            <h3>Study preferences</h3>
          </div>
        </div>

        <div className="ai-settings-grid">
          <div>
            <label htmlFor="ai-goal">Goal belajar hari ini</label>
            <input
              id="ai-goal"
              type="text"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="Misal: beresin tugas overdue dulu"
            />
          </div>

          <div>
            <label htmlFor="ai-start">Mulai belajar jam</label>
            <input
              id="ai-start"
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="ai-duration">Durasi setiap tugas</label>
            <select
              id="ai-duration"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
            >
              <option value="30">30 menit</option>
              <option value="45">45 menit</option>
              <option value="60">60 menit</option>
              <option value="90">90 menit</option>
              <option value="120">120 menit</option>
            </select>
          </div>
        </div>

        <button
          className="ai-planner-generate"
          onClick={generate}
          disabled={loading}
        >
          {loading ? "⏳ Menyusun jadwal..." : "✦ Generate My Study Plan"}
        </button>
      </section>

      {pendingActions.length > 0 && (
        <section className="panel ai-plan-result">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">PERLU KONFIRMASI</span>
              <h3>Pending Approvals ({pendingActions.length})</h3>
            </div>
            <span className="ai-plan-badge">MENUNGGU PERSETUJUAN</span>
          </div>

          <div className="ai-plan-list">
            {pendingActions.map((proposal) => (
              <div className="ai-plan-item agent-approval-card" key={proposal.id}>
                <div className="ai-plan-details">
                  <span className="agent-tool-badge">
                    {proposal.tool === "reschedule_overdue_tasks"
                      ? "Geser Jadwal"
                      : "Fokus Timer"}
                  </span>
                  <h4>{proposal.label}</h4>
                  <p>
                    <strong>Alasan:</strong>{" "}
                    {proposal.reason || "Butuh konfirmasimu sebelum diterapkan."}
                  </p>
                  <small>
                    <strong>Dampak:</strong>{" "}
                    {proposal.impact || "Memperbarui jadwal atau timer."}
                  </small>
                </div>

                <div className="agent-approval-actions">
                  <button
                    className="primary-btn"
                    onClick={() => decideProposal(proposal, "approved")}
                  >
                    Approve
                  </button>
                  <button
                    className="secondary-btn"
                    onClick={() => decideProposal(proposal, "rejected")}
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="ai-planner-stats">
        <div className="ai-planner-stat">
          <span>📚</span>
          <div>
            <strong>{totalTasks}</strong>
            <small>Total Tasks</small>
          </div>
        </div>

        <div className="ai-planner-stat">
          <span>⏳</span>
          <div>
            <strong>{pendingTasks}</strong>
            <small>Pending Tasks</small>
          </div>
        </div>

        <div className="ai-planner-stat">
          <span>🔥</span>
          <div>
            <strong>{highPriority}</strong>
            <small>High Priority</small>
          </div>
        </div>
      </div>

      <section className="panel ai-plan-result">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">YOUR PERSONALIZED PLAN</span>
            <h3>Recommended Study Schedule</h3>
          </div>

          <span className="ai-plan-badge">
            {stale ? "PERLU REFRESH ↻" : "SMART PLAN ✦"}
          </span>
        </div>

        {!generated ? (
          <div className="ai-plan-empty">
            <span>🗓️</span>
            <h3>Your study plan is waiting!</h3>
          </div>
        ) : studyPlan.length === 0 ? (
          <div className="ai-plan-empty">
            <span>🎉</span>
            <h3>All tasks completed!</h3>
            <p>Nggak ada tugas yang perlu dijadwalin. Keren!</p>
          </div>
        ) : (
          <>
            <div className="ai-plan-summary">
              <span>✨ Your plan is ready!</span>
              <p>
                Ada {studyPlan.length} tugas yang disusun untukmu.
                {stale &&
                  " Daftar tugas berubah—klik Generate ulang untuk memperbarui jadwal."}
              </p>
            </div>

            <div className="ai-plan-list">
              {studyPlan.map((task) => (
                <div className="ai-plan-item" key={`${task.id}-${task.order}`}>
                  <div className="ai-plan-number">
                    {String(task.order).padStart(2, "0")}
                  </div>

                  <div className="ai-plan-details">
                    <h4>{task.title}</h4>
                    <p>
                      {task.startTime} - {task.endTime} · {task.tag}
                    </p>
                    <small>Deadline: {task.deadline}</small>
                    {task.reason && (
                      <small className="plan-reason">💡 {task.reason}</small>
                    )}
                  </div>

                  <span
                    className={`ai-priority priority-${task.priority.toLowerCase()}`}
                  >
                    {task.priority}
                  </span>
                </div>
              ))}
            </div>

            <div className="ai-plan-tip">
              💡 <strong>Study tip:</strong> Fokus pada satu tugas terlebih dahulu.
              Setelah selesai, ambil jeda 15 menit.
            </div>
          </>
        )}
      </section>

      {auditLog.length > 0 && (
        <section className="panel ai-plan-result">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">RIWAYAT AKTIVITAS</span>
              <h3>Activity Log</h3>
            </div>
          </div>

          {auditLog.map((log) => (
            <div className="agent-log-item" key={log.id}>
              <strong>[{log.time}]</strong> {log.message}
            </div>
          ))}
        </section>
      )}
    </>
  );
}
