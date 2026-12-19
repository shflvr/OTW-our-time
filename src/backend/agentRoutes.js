import express from "express";
import crypto from "node:crypto";
import { db } from "./db.js";

const router = express.Router();

function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getDeadlineStatus(deadline, todayStr) {
  if (!deadline) return "No Deadline";
  const target = new Date(`${deadline}T00:00:00`);
  if (Number.isNaN(target.getTime())) return "No Deadline";

  const now = new Date(`${todayStr}T00:00:00`);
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

  const plan = enriched.map((task, idx) => {
    const start = cursor;
    const end = start + duration;
    cursor = end + 15;
    return {
      ...task,
      startTime: formatDotTime(start),
      endTime: formatDotTime(end),
      order: idx + 1,
    };
  });

  const nonce = crypto.randomUUID().slice(0, 8);
  const proposals = [];

  const overdue = plan.filter((t) => t.due === "Overdue");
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
    goal:
      typeof goal === "string" && goal.trim()
        ? goal.trim()
        : "Prioritaskan tugas overdue dan siapkan sesi fokus",
  };
}

router.post("/study-plan", (req, res) => {
  try {
    const { goal, start_time, duration_minutes, tasks } = req.body || {};
    const built = buildPlanAndProposals({
      goal,
      startTime: start_time,
      durationMinutes: duration_minutes,
      tasks,
    });

    const insertPlanStmt = db.prepare(`
      INSERT INTO agent_plans (goal, source, plan_json)
      VALUES (?, 'node-api', ?)
    `);

    const insertProposalStmt = db.prepare(`
      INSERT INTO agent_proposals (
        id, plan_id, tool, label, reason, impact, payload_json, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')
    `);

    const insertAuditStmt = db.prepare(`
      INSERT INTO agent_audit_logs (proposal_id, decision, source, message)
      VALUES (NULL, NULL, 'node-api', ?)
    `);

    let planId;
    db.exec("BEGIN");
    try {
      const planInfo = insertPlanStmt.run(
        built.goal,
        JSON.stringify(built.plan)
      );
      planId = Number(planInfo.lastInsertRowid);

      for (const prop of built.proposals) {
        insertProposalStmt.run(
          prop.id,
          planId,
          prop.tool,
          prop.label,
          prop.reason,
          prop.impact,
          JSON.stringify(prop.payload || {})
        );
      }

      insertAuditStmt.run(
        `Plan #${planId} dibuat: ${built.plan.length} tugas, ${built.proposals.length} proposal pending.`
      );
      db.exec("COMMIT");
    } catch (txErr) {
      db.exec("ROLLBACK");
      throw txErr;
    }

    return res.status(201).json({
      plan_id: planId,
      source: "node-api",
      plan: built.plan,
      proposals: built.proposals,
    });
  } catch (err) {
    console.error("POST /api/agent/study-plan error:", err);
    return res.status(500).json({ error: "Gagal menyimpan study plan" });
  }
});

router.post("/actions/decide", (req, res) => {
  try {
    const { proposal_id, decision } = req.body || {};
    if (!proposal_id || !["approved", "rejected"].includes(decision)) {
      return res.status(400).json({
        error:
          "proposal_id wajib ada dan decision harus 'approved' atau 'rejected'",
      });
    }

    const existing = db
      .prepare("SELECT * FROM agent_proposals WHERE id = ?")
      .get(proposal_id);

    if (!existing) {
      return res.status(404).json({ error: "Proposal tidak ditemukan" });
    }

    if (existing.status !== "pending") {
      return res.json({
        ok: true,
        idempotent: true,
        proposal_id: existing.id,
        status: existing.status,
        decided_at: existing.decided_at,
      });
    }

    const decidedAt = new Date().toISOString();
    const verb = decision === "approved" ? "DISETUJUI" : "DITOLAK";

    db.exec("BEGIN");
    try {
      const updated = db
        .prepare(`
          UPDATE agent_proposals
          SET status = ?, decided_at = ?
          WHERE id = ? AND status = 'pending'
        `)
        .run(decision, decidedAt, proposal_id);

      if (updated.changes === 0) {
        db.exec("ROLLBACK");
        const latest = db
          .prepare("SELECT * FROM agent_proposals WHERE id = ?")
          .get(proposal_id);
        return res.json({
          ok: true,
          idempotent: true,
          proposal_id,
          status: latest?.status || existing.status,
          decided_at: latest?.decided_at || existing.decided_at,
        });
      }

      db.prepare(`
        INSERT INTO agent_audit_logs (proposal_id, decision, source, message)
        VALUES (?, ?, 'node-api', ?)
      `).run(proposal_id, decision, `${verb} [API synced]: ${existing.label}`);

      db.exec("COMMIT");
    } catch (txErr) {
      db.exec("ROLLBACK");
      throw txErr;
    }

    return res.json({
      ok: true,
      idempotent: false,
      proposal_id,
      status: decision,
      decided_at: decidedAt,
    });
  } catch (err) {
    console.error("POST /api/agent/actions/decide error:", err);
    return res.status(500).json({ error: "Gagal memproses keputusan HITL" });
  }
});

router.get("/audit-logs", (req, res) => {
  try {
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const logs = db
      .prepare(`
        SELECT id, proposal_id, decision, source, message, created_at
        FROM agent_audit_logs
        ORDER BY id DESC
        LIMIT ?
      `)
      .all(limit);

    return res.json({ logs });
  } catch (err) {
    console.error("GET /api/agent/audit-logs error:", err);
    return res.status(500).json({ error: "Gagal mengambil audit logs" });
  }
});

export default router;