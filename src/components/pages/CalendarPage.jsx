import { useState } from "react";
import TaskCard from "../TaskCard";
import { getLocalDateString } from "../../utils/dateUtils";
import { calendarEventsOnDate, getCalendarDays } from "../../utils/calendarUtils";

const WEEKDAYS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

const EVENT_LABELS = {
  national: "Libur Nasional",
  collective: "Cuti Bersama",
  international: "Peringatan Internasional",
};

export default function CalendarPage({ tasks, todayString, taskHandlers }) {
  const [calendarDate, setCalendarDate] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  );
  const [selectedDate, setSelectedDate] = useState(getLocalDateString());

  const days = getCalendarDays(calendarDate);
  const selectedEvents = calendarEventsOnDate(selectedDate);
  const selectedTasks = tasks.filter((task) => task.deadline === selectedDate);

  const monthName = calendarDate.toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });

  function changeMonth(amount) {
    const nextMonth = new Date(
      calendarDate.getFullYear(),
      calendarDate.getMonth() + amount,
      1
    );
    setCalendarDate(nextMonth);
    setSelectedDate(getLocalDateString(nextMonth));
  }

  return (
    <>
      <div className="page-intro">
        <span className="eyebrow">MAKE EVERY DAY COUNT</span>
        <h1>Calendar</h1>
        <p>Lihat deadline, hari libur, dan peringatan penting berdasarkan tanggal.</p>
      </div>

      <section className="panel calendar-panel">
        <div className="calendar-top">
          <button
            className="month-btn"
            onClick={() => changeMonth(-1)}
            aria-label="Bulan sebelumnya"
          >
            ←
          </button>

          <h2>{monthName}</h2>

          <button
            className="month-btn"
            onClick={() => changeMonth(1)}
            aria-label="Bulan berikutnya"
          >
            →
          </button>
        </div>

        <div className="calendar-grid">
          {WEEKDAYS.map((day) => (
            <div className="calendar-weekday" key={day}>
              {day}
            </div>
          ))}

          {days.map((day, index) => {
            if (!day) {
              return <div className="calendar-empty" key={`empty-${index}`} />;
            }

            const dateString = [
              calendarDate.getFullYear(),
              String(calendarDate.getMonth() + 1).padStart(2, "0"),
              String(day).padStart(2, "0"),
            ].join("-");

            const hasTask = tasks.some((task) => task.deadline === dateString);
            const isSelected = selectedDate === dateString;
            const isToday = dateString === todayString;
            const dayEvents = calendarEventsOnDate(dateString);
            const hasNationalHoliday = dayEvents.some((e) => e.type === "national");
            const hasCollectiveLeave = dayEvents.some((e) => e.type === "collective");
            const hasInternational = dayEvents.some((e) => e.type === "international");

            return (
              <button
                key={dateString}
                title={dayEvents.map((event) => event.name).join(" • ")}
                aria-label={`${day} ${monthName}${
                  dayEvents.length
                    ? `: ${dayEvents.map((event) => event.name).join(", ")}`
                    : ""
                }`}
                className={`calendar-day ${isSelected ? "selected" : ""} ${
                  isToday ? "today" : ""
                } ${hasNationalHoliday ? "holiday-national" : ""} ${
                  hasCollectiveLeave ? "holiday-collective" : ""
                } ${hasInternational ? "holiday-international" : ""}`}
                onClick={() => setSelectedDate(dateString)}
              >
                {day}
                {hasTask && <span className="calendar-dot"></span>}
                {dayEvents.length > 0 && (
                  <span className="holiday-indicators" aria-hidden="true">
                    {hasNationalHoliday && <i className="holiday-indicator national" />}
                    {hasCollectiveLeave && <i className="holiday-indicator collective" />}
                    {hasInternational && <i className="holiday-indicator international" />}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="calendar-legend">
          <span className="calendar-legend-item">
            <i className="calendar-legend-dot national" /> Libur Nasional
          </span>
          <span className="calendar-legend-item">
            <i className="calendar-legend-dot collective" /> Cuti Bersama
          </span>
          <span className="calendar-legend-item">
            <i className="calendar-legend-dot international" /> Peringatan Internasional
          </span>
        </div>

        <div className="selected-date-tasks">
          <span className="eyebrow">YOUR SCHEDULE</span>

          <h3>
            {new Date(`${selectedDate}T00:00:00`).toLocaleDateString("id-ID", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </h3>

          {selectedEvents.length > 0 ? (
            <div
              className="calendar-event-list"
              aria-label="Hari penting pada tanggal ini"
            >
              {selectedEvents.map((event, index) => (
                <div
                  className={`calendar-event calendar-event-${event.type}`}
                  key={`${event.type}-${
                    event.date || `${event.month}-${event.day}`
                  }-${index}`}
                >
                  <span className="calendar-event-dot" />
                  <span className="calendar-event-name">{event.name}</span>
                  <small className="calendar-event-label">
                    {EVENT_LABELS[event.type]}
                  </small>
                </div>
              ))}
            </div>
          ) : (
            <p className="empty-text">
              Tidak ada hari libur atau peringatan khusus pada tanggal ini.
            </p>
          )}

          {selectedTasks.length ? (
            selectedTasks.map((task) => (
              <TaskCard key={task.id} task={task} {...taskHandlers} />
            ))
          ) : (
            <p className="empty-text">Belum ada tugas pada tanggal ini.</p>
          )}
        </div>
      </section>
    </>
  );
}
