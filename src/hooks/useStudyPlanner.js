import { getToken } from "../utils/api";
import { useState } from "react";
import { buildSmartPlan } from "../utils/plannerUtils";
import { useLocalStorage } from "./useLocalStorage";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
const REQUEST_TIMEOUT_MS = 10000;

// Penanda isi daftar tugas pending. Kalau berubah setelah plan dibuat -> plan "stale".
function pendingSignature(tasks) {
  return tasks
    .filter((task) => !task.done)
    .map((t) => `${t.id}|${t.title}|${t.time}|${t.tag}|${t.deadline}`)
    .join("\n");
}

export function useStudyPlanner({ tasks, setTasks, todayString, onStartFocus }) {
  const [studyPlan, setStudyPlan] = useState([]);
  const [generated, setGenerated] = useState(false);
  const [baseSignature, setBaseSignature] = useState("");
  const [startTime, setStartTime] = useState("09:00");
  const [duration, setDuration] = useState("60");
  const [goal, setGoal] = useState(
    "Prioritaskan tugas overdue dan siapkan sesi fokus"
  );
  const [loading, setLoading] = useState(false);
  const [source, setSource] = useState("local-fallback");
  const [statusNote, setStatusNote] = useState("");
  const [pendingActions, setPendingActions] = useState([]);
  const [auditLog, setAuditLog] = useLocalStorage("otwize-agent-logs", []);

  const stale = generated && pendingSignature(tasks) !== baseSignature;

  function pushAuditLog(message) {
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      message,
      time: new Date().toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    setAuditLog((prev) => [entry, ...prev].slice(0, 12));
  }

  async function requestRemotePlan(pending) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const res = await fetch(`${API_BASE}/api/agent/study-plan`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
        signal: controller.signal,
        body: JSON.stringify({
          goal,
          start_time: startTime,
          duration_minutes: Number(duration),
          tasks: pending,
        }),
      });
      if (!res.ok) return null;

      const data = await res.json();
      if (!Array.isArray(data?.plan)) return null;

      const proposals = Array.isArray(data?.proposals)
        ? data.proposals.map((item, idx) => ({
            ...item,
            id: item.id || `api-hitl-${Date.now()}-${idx}`,
            reason:
              item.reason ||
              "Diusulkan berdasarkan prioritas deadline dan antrean tugas.",
            impact:
              item.impact || "Memperbarui jadwal tugas atau memulai sesi fokus.",
          }))
        : [];

      return { plan: data.plan, proposals };
    } catch (err) {
      console.warn("Backend tidak terjangkau, pakai fallback lokal:", err);
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  async function generate() {
    const pending = tasks.filter((task) => !task.done);

    if (pending.length === 0) {
      setStudyPlan([]);
      setPendingActions([]);
      setGenerated(true);
      setBaseSignature(pendingSignature(tasks));
      setStatusNote("");
      pushAuditLog("Tidak ada tugas pending untuk dijadwalkan.");
      return;
    }

    setLoading(true);
    try {
      let result = null;
      let nextSource = "local-fallback";
      let note = API_BASE
        ? "Menampilkan jadwal lokal sementara karena server belum merespons."
        : "Menampilkan jadwal dalam mode lokal.";

      if (API_BASE) {
        result = await requestRemotePlan(pending);
        if (result) {
          nextSource = "node-api";
          note = "";
        }
      }

      if (!result) {
        result = buildSmartPlan(pending, { startTime, duration, todayString });
      }

      setStudyPlan(result.plan);
      setPendingActions(result.proposals);
      setSource(nextSource);
      setStatusNote(note);
      setGenerated(true);
      setBaseSignature(pendingSignature(tasks));

      pushAuditLog(
        `Jadwal dibuat: ${result.plan.length} tugas, ${result.proposals.length} saran menunggu konfirmasi.`
      );
    } catch (err) {
      console.error("Gagal menyusun jadwal:", err);
      setStatusNote("Gagal menyusun jadwal. Coba lagi sebentar.");
    } finally {
      setLoading(false);
    }
  }

  async function decideProposal(proposal, decision) {
    setPendingActions((prev) => prev.filter((item) => item.id !== proposal.id));

    let synced = false;
    if (API_BASE) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
      try {
        const res = await fetch(`${API_BASE}/api/agent/actions/decide`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
          signal: controller.signal,
          body: JSON.stringify({ proposal_id: proposal.id, decision }),
        });
        synced = res.ok;
      } catch {
        synced = false;
      } finally {
        clearTimeout(timer);
      }
    }

    const syncTag = API_BASE ? (synced ? " · tersimpan" : " · lokal") : "";

    if (decision === "rejected") {
      pushAuditLog(`Ditolak${syncTag}: ${proposal.label}`);
      return;
    }

    if (proposal.tool === "reschedule_overdue_tasks") {
      const ids = new Set((proposal.payload?.taskIds || []).map(String));
      const newDeadline = proposal.payload?.newDeadline || todayString;

      const nextTasks = tasks.map((task) =>
        ids.has(String(task.id)) ? { ...task, deadline: newDeadline } : task
      );
      setTasks(nextTasks);
      // Perubahan dari usulan yang disetujui tidak dianggap "stale"
      if (!stale) setBaseSignature(pendingSignature(nextTasks));

      setStudyPlan((prev) =>
        prev.map((task) =>
          ids.has(String(task.id))
            ? { ...task, deadline: newDeadline, due: "Due Today", priority: "Medium" }
            : task
        )
      );
      pushAuditLog(`Disetujui & diterapkan${syncTag}: ${proposal.label}`);
    } else if (proposal.tool === "start_pomodoro_focus") {
      onStartFocus?.(proposal.payload?.title);
      pushAuditLog(`Disetujui & diterapkan${syncTag}: ${proposal.label}`);
    }
  }

  return {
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
  };
}
