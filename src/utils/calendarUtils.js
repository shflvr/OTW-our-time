import {
  indonesiaHolidays2026,
  indonesiaCollectiveLeave2026,
  internationalObservances,
} from "../data/constants";
import {
  indonesiaHolidays2027,
  indonesiaCollectiveLeave2027,
} from "../data/holidays2027";

// Tahun baru? Tambah satu baris di masing-masing map.
const NATIONAL_BY_YEAR = {
  2026: indonesiaHolidays2026,
  2027: indonesiaHolidays2027,
};
const COLLECTIVE_BY_YEAR = {
  2026: indonesiaCollectiveLeave2026,
  2027: indonesiaCollectiveLeave2027,
};

export function calendarEventsOnDate(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);

  const national = (NATIONAL_BY_YEAR[year] || []).filter(
    (event) => event.date === dateString
  );
  const collective = (COLLECTIVE_BY_YEAR[year] || []).filter(
    (event) => event.date === dateString
  );
  const international = internationalObservances
    .filter((event) => event.month === month && event.day === day)
    .map((event) => ({ ...event, type: "international" }));

  return [...national, ...collective, ...international];
}

export function getCalendarDays(calendarDate) {
  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();

  const days = [];
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let day = 1; day <= totalDays; day++) days.push(day);
  return days;
}
