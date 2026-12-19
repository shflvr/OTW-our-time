import { useState, useEffect, useRef } from "react";
import "./App.css";
import {
  initialTasks,
  pomodoroModes,
  indonesiaHolidays2026,
  indonesiaCollectiveLeave2026,
  internationalObservances,
} from "./data/constants";

import { getLocalDateString, getAvatarInitial } from "./utils/dateUtils";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import EditTaskModal from "./components/EditTaskModal";
import {
  getDeadlineStatus,
  getTaskStats,
  filterAndSortTasks,
  isUrgent,
} from "./utils/taskUtils";
import { useFocusLog } from "./hooks/useFocusLog";
import { buildSmartPlan } from "./utils/plannerUtils";
import WeeklyStats from "./components/WeeklyStats";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

function App() {
  const [authPage, setAuthPage] = useState("landing");
  const [activePage, setActivePage] = useState("Dashboard");

  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("otwize-dark-mode") === "true"
  );

  const [tasks, setTasks] = useState(() => {
    try {
      const savedTasks = localStorage.getItem("otwize-tasks");
      return savedTasks ? JSON.parse(savedTasks) : initialTasks;
    } catch {
      return initialTasks;
    }
  });

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [sort, setSort] = useState("deadline");

  // ADD TASK
  const [taskTitle, setTaskTitle] = useState("");
  const [taskStart, setTaskStart] = useState("");
  const [taskEnd, setTaskEnd] = useState("");
  const [taskTag, setTaskTag] = useState("Academic");
  const [taskDeadline, setTaskDeadline] = useState("");
  const [taskNotice, setTaskNotice] = useState("");

  // EDIT TASK
  const [editingTask, setEditingTask] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editStart, setEditStart] = useState("");
  const [editEnd, setEditEnd] = useState("");
  const [editTag, setEditTag] = useState("Academic");
  const [editDeadline, setEditDeadline] = useState("");

  // CALENDAR
  const [calendarDate, setCalendarDate] = useState(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  );
  const [selectedDate, setSelectedDate] = useState(getLocalDateString());

  // PROFILE & AVATAR
  const [name, setName] = useState(
    () => localStorage.getItem("otwize-name") || "OTWIZE User"
  );
  const [email, setEmail] = useState(
    () => localStorage.getItem("otwize-email") || ""
  );
  const [avatarUrl, setAvatarUrl] = useState(
    () => localStorage.getItem("otwize-avatar") || ""
  );
  const [avatarError, setAvatarError] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [notice, setNotice] = useState("");

  // NOTIFICATIONS
  const [showNotifications, setShowNotifications] = useState(false);
  const [readNotifications, setReadNotifications] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("otwize-read-notifications") || "[]"
      );
    } catch {
      return [];
    }
  });

  // POMODORO TIMER
  const [pomodoroMode, setPomodoroMode] = useState("Focus");
  const [pomodoroSeconds, setPomodoroSeconds] = useState(pomodoroModes.Focus);
  const [pomodoroRunning, setPomodoroRunning] = useState(false);
  const [pomodoroEndTime, setPomodoroEndTime] = useState(null);

  const [completedSessions, setCompletedSessions] = useState(() => {
    return Number(localStorage.getItem("otwize-pomodoro-sessions") || 0);
  });

  const [timerMessage, setTimerMessage] = useState("");
  const finishedRef = useRef(false);
  const handlingFinishRef = useRef(false);
  const [focusLog, addFocusMinutes] = useFocusLog();

  // AI STUDY PLANNER
  const [studyPlan, setStudyPlan] = useState([]);
  const [plannerGenerated, setPlannerGenerated] = useState(false);
  const [plannerStale, setPlannerStale] = useState(false);
  const [studyStartTime, setStudyStartTime] = useState("09:00");
  const [studyDuration, setStudyDuration] = useState("60");
  const [agentGoal, setAgentGoal] = useState(
    "Prioritaskan tugas overdue dan siapkan sesi fokus"
  );
  const [agentLoading, setAgentLoading] = useState(false);
  const [agentSource, setAgentSource] = useState("local-fallback");
  const [agentStatusNote, setAgentStatusNote] = useState("");
  const [pendingAgentActions, setPendingAgentActions] = useState([]);
  const [agentAuditLog, setAgentAuditLog] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("otwize-agent-logs") || "[]");
    } catch {
      return [];
    }
  });

  // SAVE DATA
  useEffect(() => {
    localStorage.setItem("otwize-tasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem("otwize-name", name);
  }, [name]);

  useEffect(() => {
    localStorage.setItem("otwize-email", email);
  }, [email]);

  useEffect(() => {
    if (avatarUrl) {
      localStorage.setItem("otwize-avatar", avatarUrl);
    } else {
      localStorage.removeItem("otwize-avatar");
    }
    setAvatarError(false);
  }, [avatarUrl]);

  useEffect(() => {
    localStorage.setItem("otwize-dark-mode", String(darkMode));
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem(
      "otwize-read-notifications",
      JSON.stringify(readNotifications)
    );
  }, [readNotifications]);

  useEffect(() => {
    localStorage.setItem(
      "otwize-pomodoro-sessions",
      String(completedSessions)
    );
  }, [completedSessions]);

  useEffect(() => {
    localStorage.setItem("otwize-agent-logs", JSON.stringify(agentAuditLog));
  }, [agentAuditLog]);

  // POMODORO COUNTDOWN
  useEffect(() => {
    if (!pomodoroRunning || !pomodoroEndTime) return;

    function updateTimer() {
      const remaining = Math.max(
        0,
        Math.ceil((pomodoroEndTime - Date.now()) / 1000)
      );

      setPomodoroSeconds(remaining);

      if (
        remaining <= 0 &&
        !finishedRef.current &&
        !handlingFinishRef.current
      ) {
        finishedRef.current = true;
        handlingFinishRef.current = true;
        setPomodoroRunning(false);
        setPomodoroEndTime(null);

        if (pomodoroMode === "Focus") {
          addFocusMinutes(Math.round(pomodoroModes.Focus / 60));
          setCompletedSessions((prev) => {
            const nextSession = prev + 1;

            if (nextSession % 4 === 0) {
              setPomodoroMode("Long Break");
              setPomodoroSeconds(pomodoroModes["Long Break"]);
              setTimerMessage(
                "Empat sesi fokus selesai! Saatnya istirahat panjang. 🎉"
              );
            } else {
              setPomodoroMode("Short Break");
              setPomodoroSeconds(pomodoroModes["Short Break"]);
              setTimerMessage(
                "Sesi fokus selesai! Saatnya istirahat sebentar. ☕"
              );
            }

            return nextSession;
          });
        } else {
          setPomodoroMode("Focus");
          setPomodoroSeconds(pomodoroModes.Focus);
          setTimerMessage("Waktu istirahat selesai. Siap fokus kembali? 🍅");
        }

        handlingFinishRef.current = false;
      }
    }

    updateTimer();
    const timer = setInterval(updateTimer, 250);

    return () => clearInterval(timer);
  }, [pomodoroRunning, pomodoroEndTime, pomodoroMode, completedSessions, addFocusMinutes]);

  const today = new Date();
  const todayString = getLocalDateString(today);
  const avatarLetter = getAvatarInitial(name);

  // AVATAR UPLOAD
  function handleAvatarUpload(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setNotice("Pilih file gambar (JPG, PNG, atau WebP).");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");

        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);

        setAvatarUrl(canvas.toDataURL("image/jpeg", 0.82));
        setNotice("Foto profil berhasil diperbarui!");
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  }

  // AUDIT LOG HELPER
  function pushAuditLog(message) {
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      message,
      time: new Date().toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    setAgentAuditLog((prev) => [entry, ...prev].slice(0, 12));
  }

  // TASK STATISTICS
  const {
    completed: completedTasks,
    pending: pendingTasks,
    percentage: progressPercentage,
  } = getTaskStats(tasks);

  const filteredTasks = filterAndSortTasks(tasks, { search, filter, sort });
  const notifications = tasks.filter(isUrgent);

  // AUTHENTICATION
  function enterApp() {
    setAuthPage("app");
    setActivePage("Dashboard");
    setNotice("");
  }

  function handleLogin(e) {
  e.preventDefault();

  if (!email.trim() || !password.trim()) {
    setNotice("Email dan password wajib diisi.");
    return;
  }

  if (!name.trim() || name === "OTWIZE User") {
    const username = email.split("@")[0] || "OTWIZE User";
    const formattedName = username
      .replace(/[._-]+/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
    setName(formattedName);
  }

  setPassword("");
  enterApp();
}

  function handleRegister(e) {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !password.trim()) {
      setNotice("Semua kolom wajib diisi.");
      return;
    }

    if (password !== confirmPassword) {
      setNotice("Konfirmasi password belum sama.");
      return;
    }

    enterApp();
  }

  function handleForgot(e) {
    e.preventDefault();
    setNotice("Simulasi berhasil! Fitur kirim email akan dihubungkan nanti.");
  }

  // ADD TASK
  function addTask(e) {
    e.preventDefault();
    setTaskNotice("");

    if (!taskTitle.trim() || !taskDeadline) return;

    if (taskStart && taskEnd && taskEnd <= taskStart) {
      setTaskNotice("Jam selesai harus lebih besar dari jam mulai.");
      return;
    }

    const formattedTime =
      taskStart && taskEnd
        ? `${taskStart.replace(":", ".")} - ${taskEnd.replace(":", ".")}`
        : "Belum ditentukan";

    setTasks((previousTasks) => [
      ...previousTasks,
      {
        id: Date.now(),
        title: taskTitle.trim(),
        time: formattedTime,
        tag: taskTag,
        deadline: taskDeadline,
        done: false,
      },
    ]);

    setTaskTitle("");
    setTaskStart("");
    setTaskEnd("");
    setTaskTag("Academic");
    setTaskDeadline("");
    if (plannerGenerated) setPlannerStale(true);
  }

  // EDIT TASK
  function startEditTask(task) {
    setEditingTask(task.id);
    setEditTitle(task.title);
    setEditTag(task.tag);
    setEditDeadline(task.deadline || "");

    const parts =
      task.time && task.time.includes(" - ") ? task.time.split(" - ") : [];
    if (parts.length === 2) {
      setEditStart(parts[0].trim().replace(".", ":"));
      setEditEnd(parts[1].trim().replace(".", ":"));
    } else {
      setEditStart("");
      setEditEnd("");
    }
  }

  function saveEditTask(e) {
    e.preventDefault();

    if (!editTitle.trim() || !editDeadline) return;

    if (editStart && editEnd && editEnd <= editStart) {
      setTaskNotice("Jam selesai harus lebih besar dari jam mulai.");
      return;
    }

    setTaskNotice("");
    const formattedTime =
      editStart && editEnd
        ? `${editStart.replace(":", ".")} - ${editEnd.replace(":", ".")}`
        : "Belum ditentukan";

    setTasks((previousTasks) =>
      previousTasks.map((task) =>
        task.id === editingTask
          ? {
              ...task,
              title: editTitle.trim(),
              time: formattedTime,
              tag: editTag,
              deadline: editDeadline,
            }
          : task
      )
    );

    setEditingTask(null);
    if (plannerGenerated) setPlannerStale(true);
  }

  function toggleTask(id) {
    setTasks((previousTasks) =>
      previousTasks.map((task) =>
        task.id === id
          ? { ...task, done: !task.done, doneAt: task.done ? null : todayString }
          : task
      )
    );
    if (plannerGenerated) setPlannerStale(true);
  }

  function deleteTask(id) {
    setTasks((previousTasks) =>
      previousTasks.filter((task) => task.id !== id)
    );
    setReadNotifications((previous) =>
      previous.filter((taskId) => taskId !== id)
    );
    if (editingTask === id) {
      setEditingTask(null);
    }
    if (plannerGenerated) setPlannerStale(true);
  }

  // NOTIFICATIONS
  const notificationCount = notifications.filter(
    (task) => !readNotifications.includes(task.id)
  ).length;

  function markAllAsRead() {
    setReadNotifications((previous) => [
      ...new Set([...previous, ...notifications.map((task) => task.id)]),
    ]);
  }

  // CALENDAR
  function changeMonth(amount) {
    const nextMonth = new Date(
      calendarDate.getFullYear(),
      calendarDate.getMonth() + amount,
      1
    );

    setCalendarDate(nextMonth);
    setSelectedDate(getLocalDateString(nextMonth));
  }

  function getCalendarDays() {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    const days = [];
    for (let i = 0; i < firstDay; i++) days.push(null);
    for (let day = 1; day <= totalDays; day++) days.push(day);
    return days;
  }

  function tasksOnDate(date) {
    return tasks.filter((task) => task.deadline === date);
  }

  function calendarEventsOnDate(dateString) {
    const [year, month, day] = dateString.split("-").map(Number);

    const national =
      year === 2026
        ? indonesiaHolidays2026.filter((event) => event.date === dateString)
        : [];

    const collective =
      year === 2026
        ? indonesiaCollectiveLeave2026.filter((event) => event.date === dateString)
        : [];

    const international = internationalObservances
      .filter((event) => event.month === month && event.day === day)
      .map((event) => ({ ...event, type: "international" }));

    return [...national, ...collective, ...international];
  }

  // TASK CARD
  function renderTask(task) {
    const deadlineStatus = getDeadlineStatus(task.deadline);

    return (
      <div
        className={`task-card ${task.done ? "task-done" : ""}`}
        key={task.id}
      >
        <label className="task-check">
          <input
            type="checkbox"
            checked={task.done}
            onChange={() => toggleTask(task.id)}
          />
          <span className="custom-check"></span>
        </label>

        <div className="task-info">
          <h4>{task.title}</h4>
          <p>
            {task.time} · {task.deadline}
          </p>

          <span
            className={`deadline-status ${deadlineStatus
              .toLowerCase()
              .replaceAll(" ", "-")}`}
          >
            {deadlineStatus}
          </span>

          <div>
            <button className="edit-btn" onClick={() => startEditTask(task)}>
              ✏️ Edit
            </button>
          </div>
        </div>

        <span className={`tag tag-${task.tag.toLowerCase()}`}>{task.tag}</span>

        <button
          className="delete-btn"
          onClick={() => deleteTask(task.id)}
          title="Hapus tugas"
        >
          ×
        </button>
      </div>
    );
  }

  // DASHBOARD
  function renderDashboard() {
    return (
      <>
        <section className="welcome-card">
          <div>
            <span className="eyebrow">YOUR PRODUCTIVITY SPACE ✨</span>

            <h1>
              Hey, {name}! <br />
              Ready to make today count?
            </h1>

            <p>Atur waktumu, selesaikan tugasmu, dan capai targetmu.</p>

            <button
              className="primary-btn"
              onClick={() => setActivePage("My Tasks")}
            >
              Explore My Tasks <span>→</span>
            </button>
          </div>

          <div className="welcome-art">✦</div>
        </section>

        <div className="section-heading">
          <div>
            <span className="eyebrow">YOUR OVERVIEW</span>
            <h2>Productivity overview</h2>
          </div>

          <span className="date-label">
            {today.toLocaleDateString("id-ID", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </span>
        </div>

        <div className="stats-grid">
          <div className="stat-card stat-orange">
            <span className="stat-icon">📌</span>
            <p>Total Tasks</p>
            <h2>{tasks.length}</h2>
            <small>Semua tugas kamu</small>
          </div>

          <div className="stat-card stat-yellow">
            <span className="stat-icon">⏳</span>
            <p>In Progress</p>
            <h2>{pendingTasks}</h2>
            <small>Masih perlu diselesaikan</small>
          </div>

          <div className="stat-card stat-teal">
            <span className="stat-icon">✓</span>
            <p>Completed</p>
            <h2>{completedTasks}</h2>
            <small>Tugas yang sudah selesai</small>
          </div>
        </div>

        <section className="panel productivity-panel">
          <div className="progress-heading">
            <div>
              <span className="eyebrow">KEEP IT UP ✨</span>
              <h3>Your productivity progress</h3>
              <p>Setiap tugas selesai adalah satu langkah maju.</p>
            </div>

            <div className="progress-percentage">{progressPercentage}%</div>
          </div>

          <div
            className="progress-track-main"
            role="progressbar"
            aria-valuenow={progressPercentage}
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <div
              className="progress-fill-main"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>

          <div className="progress-footer">
            <span>✓ {completedTasks} tugas selesai</span>
            <span>{pendingTasks} tugas tersisa</span>
          </div>

          <p className="progress-message">
            {tasks.length === 0
              ? "Tambahkan tugas pertamamu untuk mulai menghitung progres!"
              : progressPercentage === 100
              ? "🎉 Semua tugas selesai! Kerja bagus!"
              : `Kamu sudah menyelesaikan ${progressPercentage}% dari semua tugas. Semangat lanjut!`}
          </p>
        </section>

        <WeeklyStats tasks={tasks} focusLog={focusLog} />

        <div className="content-grid">
          <section className="panel">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">KEEP IT MOVING</span>
                <h3>Recent tasks</h3>
              </div>

              <button
                className="text-btn"
                onClick={() => setActivePage("My Tasks")}
              >
                See all →
              </button>
            </div>

            {tasks.length ? (
              tasks.slice(0, 4).map(renderTask)
            ) : (
              <p className="empty-text">
                Belum ada tugas. Yuk, tambahkan tugas pertamamu!
              </p>
            )}
          </section>

          <section className="ai-promo">
            <span className="ai-sparkle">✦</span>
            <span className="eyebrow">YOUR STUDY COMPANION</span>
            <h2>Meet your AI study buddy.</h2>
            <p>Bantu susun rencana belajar dan atur prioritas kegiatanmu.</p>

            <button
              className="dark-btn"
              onClick={() => setActivePage("AI Study Planner")}
            >
              Discover AI <span>→</span>
            </button>
          </section>
        </div>
      </>
    );
  }

  // MY TASKS
  function renderMyTasks() {
    return (
      <>
        <div className="page-intro">
          <span className="eyebrow">PLAN IT. DO IT. DONE.</span>
          <h1>My Tasks</h1>
          <p>Semua rencana dan tugasmu ada di satu tempat.</p>
        </div>

        <section className="panel add-task-panel">
          <h3>+ Add a new task</h3>

          {taskNotice && <div className="notice-message">{taskNotice}</div>}

          <form className="task-form" onSubmit={addTask}>
            <input
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="Mau mengerjakan apa?"
              required
            />

            <div className="time-picker-group">
              <div>
                <label>Jam Mulai</label>
                <input
                  type="time"
                  value={taskStart}
                  onChange={(e) => setTaskStart(e.target.value)}
                />
              </div>

              <div>
                <label>Jam Selesai</label>
                <input
                  type="time"
                  value={taskEnd}
                  onChange={(e) => setTaskEnd(e.target.value)}
                />
              </div>
            </div>

            <select
              value={taskTag}
              onChange={(e) => setTaskTag(e.target.value)}
            >
              <option>Academic</option>
              <option>Organization</option>
              <option>Personal</option>
            </select>

            <input
              type="date"
              value={taskDeadline}
              onChange={(e) => setTaskDeadline(e.target.value)}
              required
            />

            <button className="primary-btn" type="submit">
              Add Task +
            </button>
          </form>
        </section>

        <section className="panel">
          <div className="panel-heading task-list-heading">
            <div>
              <span className="eyebrow">YOUR TO-DO LIST</span>
              <h3>Task list ({filteredTasks.length})</h3>
            </div>
          </div>

          <div className="task-tools">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari tugas..."
            />

            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option>All</option>
              <option>Academic</option>
              <option>Organization</option>
              <option>Personal</option>
            </select>

            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="deadline">Urutkan: Deadline</option>
              <option value="name">Urutkan: Nama</option>
              <option value="unfinished">Belum selesai dulu</option>
            </select>
          </div>

          {filteredTasks.length ? (
            filteredTasks.map(renderTask)
          ) : (
            <div className="empty-state">
              <span>🗂️</span>
              <h3>Belum ada tugas di sini</h3>
              <p>Coba tambah tugas atau ubah filter pencarianmu.</p>
            </div>
          )}
        </section>
      </>
    );
  }

  // CALENDAR
  function renderCalendar() {
    const days = getCalendarDays();
    const selectedEvents = calendarEventsOnDate(selectedDate);

    const monthName = calendarDate.toLocaleDateString("id-ID", {
      month: "long",
      year: "numeric",
    });

    return (
      <>
        <div className="page-intro">
          <span className="eyebrow">MAKE EVERY DAY COUNT</span>
          <h1>Calendar</h1>
          <p>Lihat deadline, hari libur, dan peringatan penting berdasarkan tanggal.</p>
        </div>

        <section className="panel calendar-panel">
          <div className="calendar-top">
            <button className="month-btn" onClick={() => changeMonth(-1)}>
              ←
            </button>

            <h2>{monthName}</h2>

            <button className="month-btn" onClick={() => changeMonth(1)}>
              →
            </button>
          </div>

          <div className="calendar-grid">
            {["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].map((day) => (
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

              const hasTask = tasksOnDate(dateString).length > 0;
              const isSelected = selectedDate === dateString;
              const isToday = dateString === todayString;
              const dayEvents = calendarEventsOnDate(dateString);
              const hasNationalHoliday = dayEvents.some(
                (event) => event.type === "national"
              );
              const hasCollectiveLeave = dayEvents.some(
                (event) => event.type === "collective"
              );
              const hasInternational = dayEvents.some(
                (event) => event.type === "international"
              );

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
                      {hasNationalHoliday && (
                        <i className="holiday-indicator national" />
                      )}
                      {hasCollectiveLeave && (
                        <i className="holiday-indicator collective" />
                      )}
                      {hasInternational && (
                        <i className="holiday-indicator international" />
                      )}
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
              <i className="calendar-legend-dot international" /> Peringatan
              Internasional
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
                      {event.type === "national"
                        ? "Libur Nasional"
                        : event.type === "collective"
                        ? "Cuti Bersama"
                        : "Peringatan Internasional"}
                    </small>
                  </div>
                ))}
              </div>
            ) : (
              <p className="empty-text">
                Tidak ada hari libur atau peringatan khusus pada tanggal ini.
              </p>
            )}

            {tasksOnDate(selectedDate).length ? (
              tasksOnDate(selectedDate).map(renderTask)
            ) : (
              <p className="empty-text">Belum ada tugas pada tanggal ini.</p>
            )}
          </div>
        </section>
      </>
    );
  }

  // POMODORO TIMER
  function changePomodoroMode(mode) {
    setPomodoroRunning(false);
    setPomodoroEndTime(null);
    finishedRef.current = false;
    handlingFinishRef.current = false;

    setPomodoroMode(mode);
    setPomodoroSeconds(pomodoroModes[mode]);
    setTimerMessage("");
  }

  function startPomodoro() {
    if (pomodoroRunning) return;

    const remaining =
      pomodoroSeconds <= 0 ? pomodoroModes[pomodoroMode] : pomodoroSeconds;

    finishedRef.current = false;
    handlingFinishRef.current = false;

    setPomodoroSeconds(remaining);
    setPomodoroEndTime(Date.now() + remaining * 1000);
    setTimerMessage("");
    setPomodoroRunning(true);
  }

  function pausePomodoro() {
    if (pomodoroEndTime) {
      const remaining = Math.max(
        0,
        Math.ceil((pomodoroEndTime - Date.now()) / 1000)
      );

      setPomodoroSeconds(remaining);
    }

    setPomodoroRunning(false);
    setPomodoroEndTime(null);
  }

  function resetPomodoro() {
    setPomodoroRunning(false);
    setPomodoroEndTime(null);
    finishedRef.current = false;
    handlingFinishRef.current = false;

    setPomodoroSeconds(pomodoroModes[pomodoroMode]);
    setTimerMessage("");
  }

  function renderPomodoro() {
    const minutes = Math.floor(pomodoroSeconds / 60);
    const seconds = pomodoroSeconds % 60;

    const formattedTime = `${String(minutes).padStart(2, "0")}:${String(
      seconds
    ).padStart(2, "0")}`;

    const totalSeconds = pomodoroModes[pomodoroMode];

    const timerProgress = Math.min(
      100,
      Math.max(0, ((totalSeconds - pomodoroSeconds) / totalSeconds) * 100)
    );

    return (
      <>
        <div className="page-intro">
          <span className="eyebrow">FOCUS ON WHAT MATTERS</span>
          <h1>Pomodoro Timer 🍅</h1>
          <p>
            Kerjain satu hal dulu, satu-satu aja. Istirahat juga bagian dari produktif, kok.
          </p>
        </div>

        <section className="pomodoro-panel">
          <div className="pomodoro-label">
            <span className="eyebrow">YOUR FOCUS SESSION</span>
            <span className="pomodoro-status">
              {pomodoroRunning ? "● TIMER RUNNING" : "● READY WHEN YOU ARE"}
            </span>
          </div>

          <div className="pomodoro-mode-selector">
            {Object.keys(pomodoroModes).map((mode) => (
              <button
                key={mode}
                className={`pomodoro-mode-btn ${
                  pomodoroMode === mode ? "active" : ""
                }`}
                onClick={() => changePomodoroMode(mode)}
              >
                {mode}
              </button>
            ))}
          </div>

          <div className="pomodoro-clock">
            <svg
              className="pomodoro-ring"
              viewBox="0 0 260 260"
              aria-hidden="true"
            >
              <circle
                className="pomodoro-ring-background"
                cx="130"
                cy="130"
                r="116"
              />

              <circle
                className="pomodoro-ring-progress"
                cx="130"
                cy="130"
                r="116"
                style={{
                  strokeDasharray: `${2 * Math.PI * 116}`,
                  strokeDashoffset: `${
                    2 * Math.PI * 116 * (1 - timerProgress / 100)
                  }`,
                }}
              />
            </svg>

            <div className="pomodoro-time">
              <span className="pomodoro-emoji">
                {pomodoroMode === "Focus" ? "🍅" : "☕"}
              </span>

              <strong>{formattedTime}</strong>

              <small>
                {pomodoroMode === "Focus"
                  ? "Time to focus"
                  : "Take a little break"}
              </small>
            </div>
          </div>

          <div className="pomodoro-controls">
            {!pomodoroRunning ? (
              <button className="pomodoro-start-btn" onClick={startPomodoro}>
                ▶ {pomodoroSeconds === 0 ? "Start Again" : "Start"}
              </button>
            ) : (
              <button className="pomodoro-start-btn" onClick={pausePomodoro}>
                Ⅱ Pause
              </button>
            )}

            <button className="pomodoro-reset-btn" onClick={resetPomodoro}>
              ↻ Reset
            </button>
          </div>

          {timerMessage && (
            <div className="pomodoro-message">✨ {timerMessage}</div>
          )}
        </section>

        <div className="pomodoro-info-grid">
          <div className="pomodoro-info-card">
            <span>🍅</span>
            <div>
              <strong>25 minutes</strong>
              <p>Focus session</p>
            </div>
          </div>

          <div className="pomodoro-info-card">
            <span>☕</span>
            <div>
              <strong>5 minutes</strong>
              <p>Short break</p>
            </div>
          </div>

          <div className="pomodoro-info-card">
            <span>🌿</span>
            <div>
              <strong>15 minutes</strong>
              <p>Long break</p>
            </div>
          </div>
        </div>

        <section className="panel pomodoro-session-panel">
          <span className="eyebrow">YOUR ACHIEVEMENT</span>
          <h3>Focus sessions completed</h3>

          <div className="session-count">
            <span>🏆</span>
            <strong>{completedSessions}</strong>
            <small>sessions</small>
          </div>

          <p>
            Setiap sesi fokus yang selesai adalah progres. Terus semangat!
          </p>

          <p className="pomodoro-cycle-note">
            Setelah 4 sesi fokus, kamu akan mendapatkan long break.
          </p>
        </section>
      </>
    );
  }

  // AI STUDY PLANNER
  async function generateStudyPlan() {
    const pending = tasks.filter((task) => !task.done);
    if (pending.length === 0) {
      setStudyPlan([]);
      setPendingAgentActions([]);
      setPlannerGenerated(true);
      setPlannerStale(false);
      setAgentStatusNote("");
      pushAuditLog("Tidak ada tugas pending untuk dijadwalkan.");
      return;
    }

    setAgentLoading(true);
    let result = null;
    let source = "local-fallback";
    let statusNote = API_BASE
      ? "Menampilkan jadwal lokal sementara karena server belum merespons."
      : "Menampilkan jadwal dalam mode lokal.";

    if (API_BASE) {
      try {
        const res = await fetch(`${API_BASE}/api/agent/study-plan`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            goal: agentGoal,
            start_time: studyStartTime,
            duration_minutes: Number(studyDuration),
            tasks: pending,
          }),
        });

        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data?.plan)) {
            const normalizedProposals = Array.isArray(data?.proposals)
              ? data.proposals.map((item, idx) => ({
                  ...item,
                  id: item.id || `api-hitl-${Date.now()}-${idx}`,
                  reason:
                    item.reason ||
                    "Diusulkan berdasarkan prioritas deadline dan antrean tugas.",
                  impact:
                    item.impact ||
                    "Memperbarui jadwal tugas atau memulai sesi fokus.",
                }))
              : [];

            result = {
              plan: data.plan,
              proposals: normalizedProposals,
            };
            source = "node-api";
            statusNote = "";
          }
        }
      } catch (err) {
        console.warn("Backend tidak terjangkau, pakai fallback lokal:", err);
      }
    }

    if (!result) {
      result = buildSmartPlan(pending, {
        startTime: studyStartTime,
        duration: studyDuration,
        todayString,
      });
      source = "local-fallback";
    }

    setStudyPlan(result.plan);
    setPendingAgentActions(result.proposals);
    setAgentSource(source);
    setAgentStatusNote(statusNote);
    setPlannerGenerated(true);
    setPlannerStale(false);
    setAgentLoading(false);

    pushAuditLog(
      `Jadwal dibuat: ${result.plan.length} tugas, ${result.proposals.length} saran menunggu konfirmasi.`
    );
  }

  async function decideProposal(proposal, decision) {
    setPendingAgentActions((prev) =>
      prev.filter((item) => item.id !== proposal.id)
    );

    let synced = false;
    if (API_BASE) {
      try {
        const res = await fetch(`${API_BASE}/api/agent/actions/decide`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            proposal_id: proposal.id,
            decision,
          }),
        });
        synced = res.ok;
      } catch {
        synced = false;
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

      setTasks((prev) =>
        prev.map((task) =>
          ids.has(String(task.id)) ? { ...task, deadline: newDeadline } : task
        )
      );
      setStudyPlan((prev) =>
        prev.map((task) =>
          ids.has(String(task.id))
            ? {
                ...task,
                deadline: newDeadline,
                due: "Due Today",
                priority: "Medium",
              }
            : task
        )
      );
      pushAuditLog(`Disetujui & diterapkan${syncTag}: ${proposal.label}`);
    } else if (proposal.tool === "start_pomodoro_focus") {
      setPomodoroMode("Focus");
      setPomodoroSeconds(pomodoroModes.Focus);
      setPomodoroEndTime(Date.now() + pomodoroModes.Focus * 1000);
      finishedRef.current = false;
      handlingFinishRef.current = false;
      setPomodoroRunning(true);
      setTimerMessage(
        `Sesi fokus dimulai untuk: ${proposal.payload?.title || "tugas teratas"}`
      );
      setActivePage("Pomodoro");
      pushAuditLog(`Disetujui & diterapkan${syncTag}: ${proposal.label}`);
    }
  }

  function renderAI() {
    const highPriority = studyPlan.filter(
      (task) => task.priority === "High"
    ).length;

    return (
      <>
        <div className="page-intro">
          <span className="eyebrow">SMARTER STUDY, BETTER RESULTS ✨</span>
          <h1>AI Study Planner</h1>
          <p>
            Bikin jadwal belajar otomatis dari daftar tugasmu. Kamu tinggal cek dulu sebelum dijalankan.
          </p>
        </div>

        <section className="ai-planner-hero">
          <div>
            <span className="ai-planner-sparkle">✦</span>
            <span className="eyebrow">
              {agentSource === "node-api" ? "TERHUBUNG" : "MODE LOKAL"}
            </span>
            <h2>Let&apos;s organize your study time!</h2>
            <p>
              OTWIZE bakal nyusun urutan belajar dari deadline mu, dan nanya dulu sebelum ngubah tugas atau jalanin timer.
            </p>
            {agentStatusNote && (
              <p className="helper-text">{agentStatusNote}</p>
            )}
          </div>

          <div className="ai-planner-art">✧</div>
        </section>

        <section className="panel ai-planner-settings">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">PERSONALIZE YOUR PLAN</span>
              <h3>Study preferences</h3>
            </div>
          </div>

          <div className="ai-settings-grid">
            <div>
              <label>Goal belajar hari ini</label>
              <input
                type="text"
                value={agentGoal}
                onChange={(e) => setAgentGoal(e.target.value)}
                placeholder="Misal: beresin tugas overdue dulu"
              />
            </div>

            <div>
              <label>Mulai belajar jam</label>
              <input
                type="time"
                value={studyStartTime}
                onChange={(e) => setStudyStartTime(e.target.value)}
              />
            </div>

            <div>
              <label>Durasi setiap tugas</label>
              <select
                value={studyDuration}
                onChange={(e) => setStudyDuration(e.target.value)}
              >
                <option value="30">30 menit</option>
                <option value="45">45 menit</option>
                <option value="60">60 menit</option>
                <option value="90">90 menit</option>
                <option value="120">120 menit</option>
              </select>
            </div>
          </div>

          <button
            className="ai-planner-generate"
            onClick={generateStudyPlan}
            disabled={agentLoading}
          >
            {agentLoading
              ? "⏳ Menyusun jadwal..."
              : "✦ Generate My Study Plan"}
          </button>
        </section>

        {pendingAgentActions.length > 0 && (
          <section className="panel ai-plan-result">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">PERLU KONFIRMASI</span>
                <h3>Pending Approvals ({pendingAgentActions.length})</h3>
              </div>
              <span className="ai-plan-badge">MENUNGGU PERSETUJUAN</span>
            </div>

            <div className="ai-plan-list">
              {pendingAgentActions.map((proposal) => (
                <div
                  className="ai-plan-item agent-approval-card"
                  key={proposal.id}
                >
                  <div className="ai-plan-details">
                    <span className="agent-tool-badge">
                      {proposal.tool === "reschedule_overdue_tasks"
                        ? "Geser Jadwal"
                        : "Fokus Timer"}
                    </span>
                    <h4>{proposal.label}</h4>
                    <p>
                      <strong>Alasan:</strong>{" "}
                      {proposal.reason ||
                        "Butuh konfirmasimu sebelum diterapkan."}
                    </p>
                    <small>
                      <strong>Dampak:</strong>{" "}
                      {proposal.impact || "Memperbarui jadwal atau timer."}
                    </small>
                  </div>

                  <div className="agent-approval-actions">
                    <button
                      className="primary-btn"
                      onClick={() => decideProposal(proposal, "approved")}
                    >
                      Approve
                    </button>
                    <button
                      className="secondary-btn"
                      onClick={() => decideProposal(proposal, "rejected")}
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="ai-planner-stats">
          <div className="ai-planner-stat">
            <span>📚</span>
            <div>
              <strong>{tasks.length}</strong>
              <small>Total Tasks</small>
            </div>
          </div>

          <div className="ai-planner-stat">
            <span>⏳</span>
            <div>
              <strong>{pendingTasks}</strong>
              <small>Pending Tasks</small>
            </div>
          </div>

          <div className="ai-planner-stat">
            <span>🔥</span>
            <div>
              <strong>{highPriority}</strong>
              <small>High Priority</small>
            </div>
          </div>
        </div>

        <section className="panel ai-plan-result">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">YOUR PERSONALIZED PLAN</span>
              <h3>Recommended Study Schedule</h3>
            </div>

            <span className="ai-plan-badge">
              {plannerStale ? "PERLU REFRESH ↻" : "SMART PLAN ✦"}
            </span>
          </div>

          {!plannerGenerated ? (
            <div className="ai-plan-empty">
              <span>🗓️</span>
              <h3>Your study plan is waiting!</h3>
            </div>
          ) : studyPlan.length === 0 ? (
            <div className="ai-plan-empty">
              <span>🎉</span>
              <h3>All tasks completed!</h3>
              <p>Nggak ada tugas yang perlu dijadwalin. Keren!</p>
            </div>
          ) : (
            <>
              <div className="ai-plan-summary">
                <span>✨ Your plan is ready!</span>
                <p>
                  Ada {studyPlan.length} tugas yang disusun untukmu.
                  {plannerStale &&
                    " Daftar tugas berubah—klik Generate ulang untuk memperbarui jadwal."}
                </p>
              </div>

              <div className="ai-plan-list">
                {studyPlan.map((task) => (
                  <div
                    className="ai-plan-item"
                    key={`${task.id}-${task.order}`}
                  >
                    <div className="ai-plan-number">
                      {String(task.order).padStart(2, "0")}
                    </div>

                    <div className="ai-plan-details">
                      <h4>{task.title}</h4>
                      <p>
                        {task.startTime} - {task.endTime} · {task.tag}
                      </p>
                      <small>Deadline: {task.deadline}</small>
                      {task.reason && (
                        <small className="plan-reason">💡 {task.reason}</small>
                      )}
                    </div>

                    <span
                      className={`ai-priority priority-${task.priority.toLowerCase()}`}
                    >
                      {task.priority}
                    </span>
                  </div>
                ))}
              </div>

              <div className="ai-plan-tip">
                💡 <strong>Study tip:</strong> Fokus pada satu tugas terlebih
                dahulu. Setelah selesai, ambil jeda 15 menit.
              </div>
            </>
          )}
        </section>

        {agentAuditLog.length > 0 && (
          <section className="panel ai-plan-result">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">RIWAYAT AKTIVITAS</span>
                <h3>Activity Log</h3>
              </div>
            </div>

            {agentAuditLog.map((log) => (
              <div className="agent-log-item" key={log.id}>
                <strong>[{log.time}]</strong> {log.message}
              </div>
            ))}
          </section>
        )}
      </>
    );
  }

  // PROFILE
  function renderProfile() {
    return (
      <>
        <div className="page-intro">
          <span className="eyebrow">THIS IS YOU</span>
          <h1>My Profile</h1>
          <p>Kelola informasi profilmu di sini.</p>
        </div>

        <section className="panel profile-panel">
          <div className="profile-avatar">
            {avatarUrl && !avatarError ? (
              <img
                src={avatarUrl}
                alt={name}
                className="profile-avatar-img"
                onError={() => setAvatarError(true)}
              />
            ) : (
              avatarLetter
            )}
          </div>

          <div className="profile-avatar-actions">
            <label className="secondary-btn avatar-upload-btn">
              Upload Foto
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                hidden
              />
            </label>

            {avatarUrl && (
              <button
                type="button"
                className="text-btn"
                onClick={() => {
                  setAvatarUrl("");
                  setNotice("Foto profil dihapus.");
                }}
              >
                Hapus Foto
              </button>
            )}
          </div>

          <h2>{name}</h2>
          <p>{email || "Belum ada email"}</p>

          <form
            className="profile-form"
            onSubmit={(e) => {
              e.preventDefault();
              setNotice("Profil berhasil diperbarui!");
            }}
          >
            <label>Full name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <button className="primary-btn" type="submit">
              Save Changes →
            </button>

            {notice && <p className="notice-message">{notice}</p>}
          </form>

          <p className="helper-text">
            Perubahan profil &amp; foto tersimpan di browser ini.
          </p>
        </section>
      </>
    );
  }

  // SETTINGS
  function renderSettings() {
    return (
      <>
        <div className="page-intro">
          <span className="eyebrow">MAKE IT YOURS</span>
          <h1>Settings</h1>
          <p>Atur tampilan OTWIZE sesuai keinginanmu.</p>
        </div>

        <section className="panel settings-panel">
          <div className="setting-row">
            <div>
              <h3>Dark Mode</h3>
              <p>Gunakan tampilan gelap agar lebih nyaman.</p>
            </div>

            <button
              className={`toggle ${darkMode ? "toggle-on" : ""}`}
              onClick={() => setDarkMode(!darkMode)}
              aria-label="Toggle dark mode"
            >
              <span />
            </button>
          </div>

          <div className="setting-row">
            <div>
              <h3>Application</h3>
              <p>OTWIZE — Your Time, Optimized.</p>
            </div>
            <span className="version-label">Version 2.0</span>
          </div>
        </section>
      </>
    );
  }

  function renderActivePage() {
    switch (activePage) {
      case "Dashboard":
        return renderDashboard();
      case "My Tasks":
        return renderMyTasks();
      case "Calendar":
        return renderCalendar();
      case "Pomodoro":
        return renderPomodoro();
      case "AI Study Planner":
        return renderAI();
      case "Profile":
        return renderProfile();
      case "Settings":
        return renderSettings();
      default:
        return renderDashboard();
    }
  }

  // LANDING PAGE
  if (authPage === "landing") {
    return (
      <div
        className={`auth-shell landing-shell ${darkMode ? "dark-mode" : ""}`}
      >
        <nav className="landing-nav">
          <button className="brand" onClick={() => setAuthPage("landing")}>
            <span className="brand-mark">o.</span>
            OTWIZE
          </button>

          <div className="landing-nav-links">
            <button onClick={() => setAuthPage("login")}>Login</button>
            <button
              className="nav-cta"
              onClick={() => setAuthPage("register")}
            >
              Get Started ↗
            </button>
          </div>
        </nav>

        <main className="landing-hero">
          <div className="hero-copy">
            <span className="hero-pill">✦ YOUR PRODUCTIVITY COMPANION</span>

            <h1>
              Make time for <span>what matters.</span>
            </h1>

            <p>
              Satu tempat untuk mengatur tugas, jadwal, dan semua hal yang ingin
              kamu capai. Biar harimu lebih terarah.
            </p>

            <div className="hero-actions">
              <button
                className="primary-btn"
                onClick={() => setAuthPage("register")}
              >
                Get Started <span>→</span>
              </button>

              <button
                className="secondary-btn"
                onClick={() => setAuthPage("login")}
              >
                I already have an account
              </button>
            </div>

            <div className="hero-note">
              <span>✓</span>
              Plan smarter. Stay focused. Get things done.
            </div>
          </div>

          <div className="hero-visual">
            <div className="floating-note note-one">
              <span>✦</span>
              <div>
                <strong>Stay productive!</strong>
                <small>One task at a time.</small>
              </div>
            </div>

            <div className="mock-dashboard">
              <div className="mock-top">
                <div>
                  <span className="mock-dot"></span>
                  <span className="mock-dot"></span>
                  <span className="mock-dot"></span>
                </div>
                <span>MY DAY ✦</span>
              </div>

              <div className="mock-greeting">
                <small>MONDAY, YOUR WAY</small>
                <h2>
                  Make today
                  <br />
                  count<span>.</span>
                </h2>
              </div>

              <div className="mock-progress">
                <div>
                  <strong>Today&apos;s progress</strong>
                  <b>2/3</b>
                </div>
                <div className="progress-track">
                  <span></span>
                </div>
              </div>

              <div className="mock-task mock-task-yellow">
                <span>✓</span>
                <div>
                  <b>Review lecture notes</b>
                  <small>09.00 AM · Academic</small>
                </div>
              </div>

              <div className="mock-task mock-task-pink">
                <span>○</span>
                <div>
                  <b>Finish project proposal</b>
                  <small>11.30 AM · Personal</small>
                </div>
              </div>

              <div className="mock-task mock-task-teal">
                <span>○</span>
                <div>
                  <b>Team meeting</b>
                  <small>02.00 PM · Organization</small>
                </div>
              </div>
            </div>

            <div className="floating-note note-two">
              <span>✧</span>
              <div>
                <strong>Your time, optimized.</strong>
                <small>Small steps, big progress.</small>
              </div>
            </div>

            <div className="hero-decoration decoration-one">✳</div>
            <div className="hero-decoration decoration-two">✦</div>
          </div>
        </main>

        <section className="landing-features">
          <div>
            <span>01 / ORGANIZE</span>
            <h3>All your tasks, in one place.</h3>
          </div>
          <div>
            <span>02 / PLAN</span>
            <h3>See your schedule clearly.</h3>
          </div>
          <div>
            <span>03 / ACHIEVE</span>
            <h3>Make progress every day.</h3>
          </div>
        </section>

        <footer className="landing-footer">
          © 2026 OTWIZE · Your Time, Optimized.
        </footer>
      </div>
    );
  }

  // LOGIN / REGISTER / FORGOT PASSWORD
  if (
    authPage === "login" ||
    authPage === "register" ||
    authPage === "forgot"
  ) {
    const isLogin = authPage === "login";
    const isRegister = authPage === "register";
    const isForgot = authPage === "forgot";

    return (
      <div className={`auth-shell auth-page ${darkMode ? "dark-mode" : ""}`}>
        <button
          className="auth-brand brand"
          onClick={() => setAuthPage("landing")}
        >
          <span className="brand-mark">o.</span>
          OTWIZE
        </button>

        <div className="auth-card">
          <button
            className="back-link"
            onClick={() => setAuthPage("landing")}
          >
            ← Back to home
          </button>

          <div className="auth-heading">
            <span className="auth-icon">
              {isLogin ? "✦" : isRegister ? "✧" : "↗"}
            </span>

            <span className="eyebrow">
              {isLogin
                ? "WELCOME BACK"
                : isRegister
                ? "JOIN THE JOURNEY"
                : "NO WORRIES"}
            </span>

            <h1>
              {isLogin
                ? "Welcome back!"
                : isRegister
                ? "Create your account."
                : "Forgot password?"}
            </h1>

            <p>
              {isLogin
                ? "Login dulu untuk lanjut mengatur harimu."
                : isRegister
                ? "Mulai perjalanan produktifmu bersama OTWIZE."
                : "Masukkan email kamu untuk proses pemulihan password."}
            </p>
          </div>

          {notice && <div className="notice-message">{notice}</div>}

          <form
            className="auth-form"
            onSubmit={
              isLogin ? handleLogin : isRegister ? handleRegister : handleForgot
            }
          >
            {isRegister && (
              <>
                <label>Full name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Masukkan nama kamu"
                  required
                />
              </>
            )}

            <label>Email address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              required
            />

            {!isForgot && (
              <>
                <label>Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  required
                />
              </>
            )}

            {isRegister && (
              <>
                <label>Confirm password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi password"
                  required
                />
              </>
            )}

            {isLogin && (
              <div className="forgot-row">
                <button
                  type="button"
                  onClick={() => {
                    setNotice("");
                    setAuthPage("forgot");
                  }}
                >
                  Forgot password?
                </button>
              </div>
            )}

            <button className="primary-btn auth-submit" type="submit">
              {isLogin
                ? "Login to OTWIZE →"
                : isRegister
                ? "Create Account →"
                : "Continue →"}
            </button>
          </form>

          <div className="auth-switch">
            {isLogin
              ? "Don't have an account?"
              : isRegister
              ? "Already have an account?"
              : "Remember your password?"}{" "}
            <button
              onClick={() => {
                setNotice("");
                setAuthPage(isLogin || isForgot ? "register" : "login");
              }}
            >
              {isLogin ? "Sign up" : isRegister ? "Login" : "Back to login"}
            </button>
          </div>

          <p className="demo-note">
            Demo frontend · Account belum tersimpan ke database.
          </p>
        </div>
      </div>
    );
  }

  // MAIN APPLICATION
  return (
    <div className={`app-layout ${darkMode ? "dark-mode" : ""}`}>
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        onLogout={() => {
          setAuthPage("landing");
          setPassword("");
          setConfirmPassword("");
          setShowNotifications(false);
          setNotice("");
          setTaskNotice("");
          pausePomodoro();
        }}
      />

      <main className="main-content">
        <Topbar
          activePage={activePage}
          setActivePage={setActivePage}
          today={today}
          showNotifications={showNotifications}
          setShowNotifications={setShowNotifications}
          notificationCount={notificationCount}
          notifications={notifications}
          markAllAsRead={markAllAsRead}
          readNotifications={readNotifications}
          getDeadlineStatus={getDeadlineStatus}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          avatarLetter={avatarLetter}
          avatarUrl={avatarUrl}
        />

        <div className="page-content">{renderActivePage()}</div>

        <EditTaskModal
          editingTask={editingTask}
          setEditingTask={setEditingTask}
          saveEditTask={saveEditTask}
          editTitle={editTitle}
          setEditTitle={setEditTitle}
          editStart={editStart}
          setEditStart={setEditStart}
          editEnd={editEnd}
          setEditEnd={setEditEnd}
          editTag={editTag}
          setEditTag={setEditTag}
          editDeadline={editDeadline}
          setEditDeadline={setEditDeadline}
        />

        <footer className="app-footer">Made with ✦ by OTWIZE Team</footer>
      </main>
    </div>
  );
}

export default App;