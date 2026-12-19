import { getLocalDateString } from "./dateUtils";

const DAY_LABELS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

/** Daftar N hari terakhir (paling lama dulu, hari ini terakhir). */
export function getLastDays(count = 7) {
  const todayString = getLocalDateString();
  return Array.from({ length: count }, (_, i) => {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - (count - 1 - i));
    const date = getLocalDateString(d);
    return { date, label: DAY_LABELS[d.getDay()], isToday: date === todayString };
  });
}

export function getDailyStats(tasks, focusLog, days) {
  return days.map((day) => ({
    ...day,
    tasksDone: tasks.filter((t) => t.doneAt === day.date).length,
    focusMinutes: focusLog[day.date] || 0,
  }));
}

/** Hari beruntun yang ada aktivitas (tugas kelar atau sesi fokus). */
export function getStreak(tasks, focusLog) {
  const activeDays = new Set([
    ...tasks.filter((t) => t.doneAt).map((t) => t.doneAt),
    ...Object.keys(focusLog).filter((date) => focusLog[date] > 0),
  ]);

  const cursor = new Date();
  cursor.setHours(12, 0, 0, 0);
  // Hari ini belum ada aktivitas? Streak kemarin belum putus.
  if (!activeDays.has(getLocalDateString(cursor))) cursor.setDate(cursor.getDate() - 1);

  let streak = 0;
  while (activeDays.has(getLocalDateString(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}