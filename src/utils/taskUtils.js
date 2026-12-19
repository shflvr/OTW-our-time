const MS_PER_DAY = 1000 * 60 * 60 * 24;
const NO_DEADLINE = "9999-12-31";

export const TIME_NOT_SET = "Belum ditentukan";
export const TASK_TAGS = ["Academic", "Organization", "Personal"];

/** "09:00","10:30" -> "09.00 - 10.30" */
export function formatTimeRange(start, end) {
  return start && end
    ? `${start.replace(":", ".")} - ${end.replace(":", ".")}`
    : TIME_NOT_SET;
}

/** "09.00 - 10.30" -> { start: "09:00", end: "10:30" } */
export function parseTimeRange(time) {
  const parts = time?.split(" - ") ?? [];
  if (parts.length !== 2) return { start: "", end: "" };
  return {
    start: parts[0].trim().replace(".", ":"),
    end: parts[1].trim().replace(".", ":"),
  };
}

export const isValidTimeRange = (start, end) => !(start && end && end <= start);

export function getDeadlineStatus(deadline) {
  if (!deadline) return "No Deadline";
  const target = new Date(`${deadline}T00:00:00`);
  if (Number.isNaN(target.getTime())) return "No Deadline";

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((target - today) / MS_PER_DAY);

  if (diff < 0) return "Overdue";
  if (diff === 0) return "Due Today";
  if (diff === 1) return "Tomorrow";
  return "Upcoming";
}

export const isUrgent = (task) =>
  !task.done && ["Overdue", "Due Today", "Tomorrow"].includes(getDeadlineStatus(task.deadline));

export const byDeadline = (a, b) =>
  (a.deadline || NO_DEADLINE).localeCompare(b.deadline || NO_DEADLINE);

export function filterAndSortTasks(tasks, { search, filter, sort }) {
  const query = search.toLowerCase();
  return tasks
    .filter((t) => t.title.toLowerCase().includes(query))
    .filter((t) => filter === "All" || t.tag === filter)
    .sort((a, b) => {
      if (sort === "name") return a.title.localeCompare(b.title);
      if (sort === "unfinished") return Number(a.done) - Number(b.done);
      return byDeadline(a, b);
    });
}

export function getTaskStats(tasks) {
  const completed = tasks.filter((t) => t.done).length;
  return {
    total: tasks.length,
    completed,
    pending: tasks.length - completed,
    percentage: tasks.length ? Math.round((completed / tasks.length) * 100) : 0,
  };
}

/* ---------- Kalender ---------- */

export const toDateString = (year, monthIndex, day) =>
  [year, String(monthIndex + 1).padStart(2, "0"), String(day).padStart(2, "0")].join("-");

/** Array hari untuk grid kalender; `null` = sel kosong sebelum tanggal 1. */
export function getCalendarDays(date) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const offset = new Date(year, month, 1).getDay();
  const total = new Date(year, month + 1, 0).getDate();
  return [...Array(offset).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
}

/* ---------- AI Study Planner (fallback lokal) ---------- */

const PRIORITY_RANK = { High: 0, Medium: 1, Low: 2 };
const BREAK_MINUTES = 15;

const priorityFor = (due) =>
  due === "Overdue" ? "High" : due === "Due Today" || due === "Tomorrow" ? "Medium" : "Low";

const formatClock = (totalMinutes) => {
  const h = Math.floor(totalMinutes / 60) % 24;
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, "0")}.${String(m).padStart(2, "0")}`;
};

export function buildLocalPlan(pending, { startTime, duration, todayString }) {
  const safeStart = /^\d{2}:\d{2}$/.test(startTime) ? startTime : "09:00";
  const [h, m] = safeStart.split(":").map(Number);
  const slot = Math.max(15, Number(duration) || 60);
  let cursor = h * 60 + m;

  const plan = pending
    .map((task) => {
      const due = getDeadlineStatus(task.deadline);
      return { ...task, due, priority: priorityFor(due) };
    })
    .sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] || byDeadline(a, b))
    .map((task, index) => {
      const start = cursor;
      cursor += slot + BREAK_MINUTES;
      return { ...task, startTime: formatClock(start), endTime: formatClock(start + slot), order: index + 1 };
    });

  return { plan, proposals: buildProposals(plan, todayString) };
}

function buildProposals(plan, todayString) {
  const nonce = crypto?.randomUUID?.().slice(0, 8) ?? String(Date.now());
  const proposals = [];
  const overdue = plan.filter((t) => t.due === "Overdue");

  if (overdue.length) {
    const preview = overdue.slice(0, 2).map((t) => t.title).join(", ");
    proposals.push({
      id: `hitl-reschedule-${nonce}`,
      tool: "reschedule_overdue_tasks",
      label: `Geser ${overdue.length} tugas overdue ke ${todayString}`,
      reason: `Ada tugas lewat deadline (${preview}${overdue.length > 2 ? ", ..." : ""}) yang berisiko menumpuk.`,
      impact: `Deadline berubah -> ${todayString}`,
      payload: { taskIds: overdue.map((t) => t.id), newDeadline: todayString },
    });
  }

  const top = plan[0];
  if (top) {
    proposals.push({
      id: `hitl-pomodoro-${nonce}`,
      tool: "start_pomodoro_focus",
      label: `Mulai sesi Focus (25:00) untuk "${top.title}"`,
      reason: `Prioritas tertinggi (${top.priority}) dengan deadline ${top.deadline || "belum diatur"}.`,
      impact: "Timer pindah ke tab Pomodoro & mulai 25:00",
      payload: { title: top.title },
    });
  }
  return proposals;
}