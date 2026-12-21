import { getLocalDateString } from "./dateUtils";
import { getStreak } from "./statsUtils";

export const SESSION_MINUTES = 25;
const DAY_NAMES = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];

const sessionsOf = (minutes) => Math.floor((minutes || 0) / SESSION_MINUTES);

/** Total sesi fokus, tugas selesai, menit fokus, dan streak. */
export function getProfileTotals(tasks, focusLog) {
  const totalMinutes = Object.values(focusLog).reduce((sum, m) => sum + (m || 0), 0);
  return {
    totalMinutes,
    totalSessions: Object.values(focusLog).reduce((sum, m) => sum + sessionsOf(m), 0),
    tasksDone: tasks.filter((t) => t.done).length,
    streak: getStreak(tasks, focusLog),
  };
}

export const BADGES = [
  { id: "s1", icon: "🌱", title: "Langkah pertama", desc: "Selesaikan 1 sesi fokus", key: "totalSessions", target: 1 },
  { id: "s5", icon: "🍅", title: "Fokus 5 sesi", desc: "Selesaikan 5 sesi fokus", key: "totalSessions", target: 5 },
  { id: "s25", icon: "🧠", title: "Fokus 25 sesi", desc: "Selesaikan 25 sesi fokus", key: "totalSessions", target: 25 },
  { id: "t1", icon: "✅", title: "Tugas pertama", desc: "Selesaikan 1 tugas", key: "tasksDone", target: 1 },
  { id: "t10", icon: "📚", title: "10 tugas selesai", desc: "Selesaikan 10 tugas", key: "tasksDone", target: 10 },
  { id: "t50", icon: "🏆", title: "50 tugas selesai", desc: "Selesaikan 50 tugas", key: "tasksDone", target: 50 },
  { id: "k3", icon: "🔥", title: "Streak 3 hari", desc: "Aktif 3 hari berturut-turut", key: "streak", target: 3 },
  { id: "k7", icon: "⚡", title: "Streak 7 hari", desc: "Aktif 7 hari berturut-turut", key: "streak", target: 7 },
];

/** `earned` = { idBadge: tanggal } yang tersimpan, supaya badge tidak terkunci lagi. */
export function getBadges(totals, earned = {}) {
  return BADGES.map((b) => {
    const current = totals[b.key] || 0;
    const unlocked = current >= b.target || Boolean(earned[b.id]);
    return { ...b, current: unlocked ? b.target : current, unlocked, since: earned[b.id] || null };
  });
}

function addDays(date, n) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

/** Senin dari minggu yang memuat tanggal tsb (jam 12 siang, aman dari DST). */
function mondayOf(date) {
  const d = new Date(date);
  d.setHours(12, 0, 0, 0);
  return addDays(d, -((d.getDay() + 6) % 7));
}

function levelOf(minutes) {
  if (minutes <= 0) return 0;
  if (minutes <= 25) return 1;
  if (minutes <= 50) return 2;
  if (minutes <= 100) return 3;
  return 4;
}

/** Heatmap N minggu: kolom = minggu (Senin–Minggu), plus hari paling rajin. */
export function getHeatmap(focusLog, weeks = 12) {
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const todayString = getLocalDateString(today);
  const start = addDays(mondayOf(today), -7 * (weeks - 1));
  const perWeekday = Array(7).fill(0);

  const columns = Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const date = getLocalDateString(addDays(start, w * 7 + d));
      const minutes = focusLog[date] || 0;
      const future = date > todayString;
      if (!future) perWeekday[d] += minutes;
      return { date, minutes, future, level: levelOf(minutes), isToday: date === todayString };
    })
  );

  const best = Math.max(...perWeekday);
  return { columns, bestDay: best > 0 ? DAY_NAMES[perWeekday.indexOf(best)] : null, dayNames: DAY_NAMES };
}
