import express from "express";
import crypto from "node:crypto";
import { pool, transaction } from "./db.js";

const router = express.Router();
const TZ = process.env.TZ_NAME || "Asia/Jakarta";

function getLocalDateString(date = new Date()) {
  // Format "en-CA" menghasilkan YYYY-MM-DD
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function getDeadlineStatus(deadline, todayStr) {
  if (!deadline) return "No Deadline";
  // Dua-duanya diparse sebagai UTC supaya selisih harinya bulat dan tidak
  // terpengaruh zona waktu server.
  const target = new Date(`${deadline}T00:00:00Z`);
  if (Number.isNaN(target.getTime())) return "No Deadline";

  const now = new Date(`${todayStr}T00:00:00Z`);
  const diffDays = Math.round((target - now) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return "Overdue";
  if (diffDays === 0) return "Due Today";
  if (diffDays === 1) return "Tomorrow";
  return "Upcoming";
}

function formatDotTime(totalMinutes) {
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  const hour = Math.floor(normalized / 60);
  const minute = normalized % 60;
  return `${String(hour).padStart(2, "0")}.${String(minute).padStart(2, "0")}`;
}

function parseStartMinutes(startTime) {
  const match = /^(\d{2}):(\d{2})$/.exec(String(startTime || "").trim());
  if (!match) return 9 * 60;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return 9 * 60;
  return hour * 60 + minute;
}

function buildPlanAndProposals({ goal, startTime, durationMinutes, tasks }) {
  const priorityRank = { High: 0, Medium: 1, Low: 2 };
  const todayStr = getLocalDateString();

  const pending = (Array.isArray(tasks) ? tasks : []).filter((t) => !t?.done);

  const enriched = pending
    .map((task) => {
      const due = getDeadlineStatus(task.deadline, todayStr);
      let priority = "Low";
      if (due === "Overdue") priority = "High";
      else if (due === "Due Today" || due === "Tomorrow") priority = "Medium";
      return { ...task, due, priority };
    })
    .sort((a, b) => {
      if (priorityRank[a.priority] !== priorityRank[b.priority]) {
        return priorityRank[a.priority] - priorityRank[b.priority];
      }
      return (a.deadline || "9999-12-31").localeCompare(
        b.deadline || "9999-12-31"
      );
    });

  let cursor = parseStartMinutes(startTime);
  const rawDuration = Number(durationMinutes);
  const duration =
    Number.isFinite(rawDuration) && rawDuration >= 15
      ? Math.min(480, Math.round(rawDuration))
      : 60;

  const plan = [];
  for (const task of enriched) {
    const start = cursor;
    const end = start + duration;
    if (end > 1440) break;
    plan.push({
      ...task,
      startTime: formatDotTime(start),
      endTime: formatDotTime(end),
      order: plan.length + 1,
    });
    cursor = end + 15;
  }
  const notScheduled = enriched.length - plan.length;

  const nonce = crypto.randomUUID().slice(0, 8);
  const proposals = [];


  const overdue = enriched.filter((t) => t.due === "Overdue");
  if (overdue.length > 0) {
    const preview = overdue
      .slice(0, 2)
      .map((t) => t.title)
      .join(", ");
    proposals.push({
      id: `hitl-reschedule-${nonce}`,
      tool: "reschedule_overdue_tasks",
      label: `Geser ${overdue.length} tugas overdue ke ${todayStr}`,
      reason: `Ada tugas lewat deadline (${preview}${overdue.length > 2 ? ", ..." : ""}) yang berisiko menumpuk.`,
      impact: `Deadline berubah -> ${todayStr}`,
      payload: {
        taskIds: overdue.map((t) => String(t.id)),
        newDeadline: todayStr,
      },
    });
  }

  if (plan[0]) {
    proposals.push({
      id: `hitl-pomodoro-${nonce}`,
      tool: "start_pomodoro_focus",
      label: `Mulai sesi Focus (25:00) untuk "${plan[0].title}"`,
      reason: `Prioritas tertinggi (${plan[0].priority}) dengan deadline ${plan[0].deadline || "belum diatur"}.`,
      impact: "Timer pindah ke tab Pomodoro & mulai 25:00",
      payload: { title: plan[0].title },
    });
  }

  return {
    plan,
    proposals,
    notScheduled,
    goal:
      typeof goal === "string" && goal.trim()
        ? goal.trim().slice(0, 200)
        : "Prioritaskan tugas overdue dan siapkan sesi fokus",
  };
}

router.post("/study-plan", async (req, res) => {
  try {
    const { goal, start_time, duration_minutes, tasks } = req.body || {};

   
    if (!Array.isArray(tasks) || tasks.length > 100) {
      return res
        .status(400)
        .json({ error: "tasks harus berupa array, maksimal 100 item." });
    }
    if (
      tasks.some(
        (t) =>
          !t ||
          typeof t.title !== "string" ||
          t.title.length > 200 ||
          (t.deadline != null &&
            t.deadline !== "" &&
            !/^\d{4}-\d{2}-\d{2}$/.test(String(t.deadline)))
      )
    ) {
      return res.status(400).json({
        error:
          "Setiap tugas butuh title (maks 200 karakter) dan deadline YYYY-MM-DD.",
      });
    }
    if (typeof goal === "string" && goal.length > 200) {
      return res.status(400).json({ error: "goal maksimal 200 karakter." });
    }

    const built = buildPlanAndProposals({
      goal,
      startTime: start_time,
      durationMinutes: duration_minutes,
      tasks,
    });

    const planId = await transaction(async (db) => {
      const [info] = await db.execute("INSERT INTO agent_plans (goal, plan_json) VALUES (?, ?)", [
        built.goal, JSON.stringify(built.plan),
      ]);
      for (const p of built.proposals) {
        await db.execute(
          "INSERT INTO agent_proposals (id, plan_id, user_id, tool, label, reason, impact, payload_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
          [p.id, info.insertId, req.userId, p.tool, p.label, p.reason, p.impact, JSON.stringify(p.payload || {})]
        );
      }
      await db.execute("INSERT INTO agent_audit_logs (message) VALUES (?)", [
        `Plan #${info.insertId} dibuat: ${built.plan.length} tugas.`,
      ]);
      return info.insertId;
    });

    return res.status(201).json({
      plan_id: planId,
      source: "node-api",
      plan: built.plan,
      proposals: built.proposals,
      not_scheduled: built.notScheduled,
    });
  } catch (err) {
    console.error("POST /api/agent/study-plan error:", err);
    return res.status(500).json({ error: "Gagal menyimpan study plan" });
  }
});

router.post("/actions/decide", async (req, res) => {
  try {
    const { proposal_id, decision } = req.body || {};
    if (
      typeof proposal_id !== "string" ||
      !proposal_id ||
      proposal_id.length > 100 ||
      !["approved", "rejected"].includes(decision)
    ) {
      return res.status(400).json({
        error:
          "proposal_id wajib ada dan decision harus 'approved' atau 'rejected'",
      });
    }

    const decidedAt = new Date().toISOString();
    const [updated] = await pool.execute(
      "UPDATE agent_proposals SET status = ?, decided_at = ? WHERE id = ? AND user_id = ? AND status = 'pending'",
      [decision, decidedAt, proposal_id, req.userId]
    );
    const [[row]] = await pool.execute("SELECT * FROM agent_proposals WHERE id = ? AND user_id = ?", [proposal_id, req.userId]);
    if (!row) return res.status(404).json({ error: "Proposal tidak ditemukan" });
    if (row.status !== decision) {
      return res.status(409).json({ error: `Proposal sudah ${row.status}`, status: row.status });
    }
    if (updated.affectedRows) {
      await pool.execute("INSERT INTO agent_audit_logs (proposal_id, decision, message) VALUES (?, ?, ?)", [
        proposal_id, decision, `${decision === "approved" ? "DISETUJUI" : "DITOLAK"}: ${row.label}`,
      ]);
    }
    return res.json({ ok: true, proposal_id, status: decision, decided_at: row.decided_at });
  } catch (err) {
    console.error("POST /api/agent/actions/decide error:", err);
    return res.status(500).json({ error: "Gagal memproses keputusan HITL" });
  }
});


router.get("/audit-logs", async (req, res) => {
  const token = process.env.ADMIN_TOKEN;
  if (!token || req.get("x-admin-token") !== token) {
    return res.status(404).json({ error: "Not found" });
  }

  try {
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    // limit sudah dipastikan angka 1-100
    const [logs] = await pool.query(
      "SELECT * FROM agent_audit_logs ORDER BY id DESC LIMIT ?", [Math.trunc(limit)]
    );

    return res.json({ logs });
  } catch (err) {
    console.error("GET /api/agent/audit-logs error:", err);
    return res.status(500).json({ error: "Gagal mengambil audit logs" });
  }
});

export default router;