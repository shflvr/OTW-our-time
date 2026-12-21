import { useState } from "react";
import { api } from "../utils/api";
import { formatTimeRange } from "../utils/timeUtils";

export default function AgentChat({ tasks, setTasks }) {
  const [message, setMessage] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function run(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      setResult(await api("/agent/chat", "POST", { message, tasks }));
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }

  const edit = (id, changes) =>
    setResult((r) => ({
      ...r,
      proposals: r.proposals.map((p) => (p.id === id ? { ...p, payload: { ...p.payload, ...changes } } : p)),
    }));

  function apply({ tool, payload }) {
    const { id, title, deadline, start, end, tag, items = [] } = payload;
    const added = items.filter(Boolean).map((text, i) => ({ id: Date.now() + i, text, done: false }));
    const time = formatTimeRange(start, end);
    setTasks((prev) => {
      if (tool === "usulkan_tambah_tugas") {
        return [...prev, { id: Date.now(), title, deadline, time, tag: tag || "Personal", done: false, subtasks: added }];
      }
      return prev.map((t) => {
        if (String(t.id) !== String(id)) return t;
        if (tool === "usulkan_subtugas") {
          return { ...t, subtasks: [...(t.subtasks || []), ...added] };
        }
        return { ...t, ...(deadline && { deadline }), ...(start && end && { time }) };
      });
    });
  }

  async function decide(proposal, decision) {
    setError("");
    try {
      await api("/agent/actions/decide", "POST", { proposal_id: proposal.id, decision });
      if (decision === "approved") apply(proposal);
      setResult((r) => ({ ...r, proposals: r.proposals.filter((p) => p.id !== proposal.id) }));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="panel agent-box">
      <h3>Tanya agen OTWIZE</h3>
      <p className="agent-hint">Ceritakan agendamu. Tidak ada yang berubah sebelum kamu setujui.</p>
      <form className="agent-form" onSubmit={run}>
        <textarea rows="3" value={message} maxLength="3000" required onChange={(e) => setMessage(e.target.value)}
          placeholder="Tulis agendamu, atau tempel chat dari klien di sini" />
        <button className="primary-btn" disabled={loading}>{loading ? "Berpikir..." : "Jalankan"}</button>
      </form>
      <div className="agent-chips">
        {["Atur jadwal hari ini", "Pecah tugas terdekat jadi subtugas", "Cek jadwal yang bentrok"].map((text) => (
          <button type="button" key={text} onClick={() => setMessage(text)}>{text}</button>
        ))}
        <button type="button" onClick={() => setMessage("Jadikan chat klien ini tugas:\n")}>Tempel chat klien</button>
      </div>
      {error && <div className="notice-message">{error}</div>}
      {result && (
        <>
          <div className="agent-steps">
            {result.steps.map((step, i) => <span key={i}>{i + 1}. {step.replaceAll("_", " ")}</span>)}
          </div>
          <p className="agent-reply">{result.reply.replaceAll("**", "")}</p>
          {result.proposals.map((p) => (
            <div className="agent-proposal" key={p.id}>
              <div className="ai-plan-details">
                <h4>{p.label}</h4>
                <p>{p.reason}</p>
                {p.tool === "usulkan_tambah_tugas" && p.payload.items && (
                  <textarea rows="3" aria-label="Subtugas" value={p.payload.items.join("\n")}
                    onChange={(e) => edit(p.id, { items: e.target.value.split("\n") })} />
                )}
                {p.tool === "usulkan_subtugas" ? (
                  <textarea rows="4" value={p.payload.items.join("\n")}
                    onChange={(e) => edit(p.id, { items: e.target.value.split("\n") })} />
                ) : (
                  <div className="agent-fields">
                    {[["deadline", "Tanggal"], ["start", "Mulai"], ["end", "Selesai"]].map(([key, text]) => (
                      <label key={key}>
                        {text}
                        <input type={key === "deadline" ? "date" : "time"} value={p.payload[key] || ""}
                          onChange={(e) => edit(p.id, { [key]: e.target.value })} />
                      </label>
                    ))}
                  </div>
                )}
              </div>
              <div className="agent-approval-actions">
                <button className="primary-btn" onClick={() => decide(p, "approved")}>Setujui</button>
                <button className="secondary-btn" onClick={() => decide(p, "rejected")}>Tolak</button>
              </div>
            </div>
          ))}
        </>
      )}
    </section>
  );
}
