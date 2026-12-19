import { buildLocalPlan, parseTimeRange } from "./taskUtils";

const BREAK_MINUTES = 15;
const TIME_PATTERN = /^\d{2}:\d{2}$/;

const toMinutes = (hhmm) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

const toClock = (total) =>
  `${String(Math.floor(total / 60) % 24).padStart(2, "0")}.${String(total % 60).padStart(2, "0")}`;

/** Tugas hari ini yang sudah punya jam sendiri = slot terkunci. */
function getFixedSlot(task, todayString) {
  if (task.deadline !== todayString) return null;
  const { start, end } = parseTimeRange(task.time);
  if (!TIME_PATTERN.test(start) || !TIME_PATTERN.test(end)) return null;
  return { start: toMinutes(start), end: toMinutes(end) };
}

/** Geser `cursor` sampai sesi sepanjang `length` menit nggak nabrak slot terkunci. */
function nextFreeStart(cursor, length, busy) {
  let moved = true;
  while (moved) {
    moved = false;
    for (const slot of busy) {
      if (cursor < slot.end && cursor + length > slot.start) {
        cursor = slot.end + BREAK_MINUTES;
        moved = true;
      }
    }
  }
  return cursor;
}

function reasonFor(task, isFixed) {
  if (isFixed) return "Udah punya jam sendiri, jadi dikunci di jam itu.";
  if (task.due === "Overdue") return "Udah lewat deadline, jadi dikerjain paling awal.";
  if (task.due === "Due Today") return "Deadline-nya hari ini.";
  if (task.due === "Tomorrow") return "Deadline besok, mending dicicil dari sekarang.";
  return task.deadline
    ? `Deadline-nya ${task.deadline}, jadi dapet slot setelah yang lebih mepet.`
    : "Belum ada deadline, jadi ditaruh belakangan.";
}

/**
 * Rencana belajar lokal yang menghindari tugas berjam tetap hari ini
 * dan menyertakan alasan di tiap tugas.
 */
export function buildSmartPlan(pending, options) {
  const { startTime, duration, todayString } = options;
  const { plan: ranked, proposals } = buildLocalPlan(pending, options);

  const sessionLength = Math.max(15, Number(duration) || 60);
  let cursor = toMinutes(TIME_PATTERN.test(startTime) ? startTime : "09:00");

  const withSlots = ranked.map((task) => ({ ...task, fixed: getFixedSlot(task, todayString) }));
  const busy = withSlots.filter((t) => t.fixed).map((t) => t.fixed);

  const scheduled = withSlots.map((task) => {
    if (task.fixed) return { ...task, start: task.fixed.start, end: task.fixed.end };
    const start = nextFreeStart(cursor, sessionLength, busy);
    cursor = start + sessionLength + BREAK_MINUTES;
    return { ...task, start, end: start + sessionLength };
  });

  const plan = scheduled
    .sort((a, b) => a.start - b.start)
    .map(({ fixed, start, end, ...task }, index) => ({
      ...task,
      startTime: toClock(start),
      endTime: toClock(end),
      order: index + 1,
      reason: reasonFor(task, Boolean(fixed)),
    }));

  return { plan, proposals };
}