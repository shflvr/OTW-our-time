import { useEffect, useState } from "react";
import "./App.css";

import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import EditTaskModal from "./components/EditTaskModal";
import LandingPage from "./components/auth/LandingPage";
import AuthPage from "./components/auth/AuthPage";
import DashboardPage from "./components/pages/DashboardPage";
import TasksPage from "./components/pages/TasksPage";
import CalendarPage from "./components/pages/CalendarPage";
import PomodoroPage from "./components/pages/PomodoroPage";
import StudyPlannerPage from "./components/pages/StudyPlannerPage";
import ProfilePage from "./components/pages/ProfilePage";
import SettingsPage from "./components/pages/SettingsPage";

import { getLocalDateString, getAvatarInitial } from "./utils/dateUtils";
import { getDeadlineStatus, getTaskStats, isUrgent } from "./utils/taskUtils";
import { formatTimeRange, isInvalidRange, parseTimeRange } from "./utils/timeUtils";

import { useFocusLog } from "./hooks/useFocusLog";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { usePomodoro } from "./hooks/usePomodoro";
import { useStudyPlanner } from "./hooks/useStudyPlanner";
import { useTasks } from "./hooks/useTasks";

function App() {
  // ===== NAVIGASI & TAMPILAN =====
  const [authPage, setAuthPage] = useState("landing");
  const [activePage, setActivePage] = useState("Dashboard");
  const [darkMode, setDarkMode] = useLocalStorage("otwize-dark-mode", false);

  // ===== PROFIL =====
  const [name, setName] = useLocalStorage("otwize-name", "OTWIZE User", { raw: true });
  const [email, setEmail] = useLocalStorage("otwize-email", "", { raw: true });
  const [avatarUrl, setAvatarUrl] = useLocalStorage("otwize-avatar", "", { raw: true });
  const [avatarError, setAvatarError] = useState(false);

  useEffect(() => {
    setAvatarError(false);
  }, [avatarUrl]);

  const avatarLetter = getAvatarInitial(name);

  // ===== TANGGAL =====
  const today = new Date();
  const todayString = getLocalDateString(today);

  // ===== TUGAS =====
  const { tasks, setTasks, addTask, updateTask, toggleTask, deleteTask } =
    useTasks(todayString);
  const stats = getTaskStats(tasks);

  // ===== EDIT TUGAS (modal) =====
  const [editingTask, setEditingTask] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editStart, setEditStart] = useState("");
  const [editEnd, setEditEnd] = useState("");
  const [editTag, setEditTag] = useState("Academic");
  const [editDeadline, setEditDeadline] = useState("");
  const [editError, setEditError] = useState("");

  function startEditTask(task) {
    const { start, end } = parseTimeRange(task.time);
    setEditingTask(task.id);
    setEditTitle(task.title);
    setEditTag(task.tag);
    setEditDeadline(task.deadline || "");
    setEditStart(start);
    setEditEnd(end);
    setEditError("");
  }

  function saveEditTask(e) {
    e.preventDefault();
    if (!editTitle.trim() || !editDeadline) return;

    if (isInvalidRange(editStart, editEnd)) {
      setEditError("Jam selesai harus lebih besar dari jam mulai.");
      return;
    }

    updateTask(editingTask, {
      title: editTitle.trim(),
      time: formatTimeRange(editStart, editEnd),
      tag: editTag,
      deadline: editDeadline,
    });
    setEditError("");
    setEditingTask(null);
  }

  // ===== NOTIFIKASI =====
  const [showNotifications, setShowNotifications] = useState(false);
  const [readNotifications, setReadNotifications] = useLocalStorage(
    "otwize-read-notifications",
    []
  );
  const notifications = tasks.filter(isUrgent);
  const notificationCount = notifications.filter(
    (task) => !readNotifications.includes(task.id)
  ).length;

  function markAllAsRead() {
    setReadNotifications((prev) => [
      ...new Set([...prev, ...notifications.map((task) => task.id)]),
    ]);
  }

  function handleDeleteTask(id) {
    deleteTask(id);
    setReadNotifications((prev) => prev.filter((taskId) => taskId !== id));
    if (editingTask === id) setEditingTask(null);
  }

  const taskHandlers = {
    onToggle: toggleTask,
    onEdit: startEditTask,
    onDelete: handleDeleteTask,
  };

  // ===== POMODORO & AI PLANNER =====
  const [focusLog, addFocusMinutes] = useFocusLog();
  const pomodoro = usePomodoro({ onFocusComplete: addFocusMinutes });

  const planner = useStudyPlanner({
    tasks,
    setTasks,
    todayString,
    onStartFocus: (title) => {
      pomodoro.startFocus(title);
      setActivePage("Pomodoro");
    },
  });

  // ===== AUTH =====
  function enterApp() {
    setAuthPage("app");
    setActivePage("Dashboard");
  }

  function handleLogin() {
    // Nama dari email hanya dipakai kalau user belum punya nama sendiri
    if (!name.trim() || name === "OTWIZE User") {
      const username = email.split("@")[0] || "OTWIZE User";
      setName(
        username
          .replace(/[._-]+/g, " ")
          .replace(/\b\w/g, (letter) => letter.toUpperCase())
      );
    }
    enterApp();
  }

  function handleLogout() {
    pomodoro.pause();
    setShowNotifications(false);
    setAuthPage("landing");
  }

  // ===== HALAMAN AKTIF =====
  function renderActivePage() {
    switch (activePage) {
      case "My Tasks":
        return (
          <TasksPage tasks={tasks} onAdd={addTask} taskHandlers={taskHandlers} />
        );
      case "Calendar":
        return (
          <CalendarPage
            tasks={tasks}
            todayString={todayString}
            taskHandlers={taskHandlers}
          />
        );
      case "Pomodoro":
        return <PomodoroPage pomodoro={pomodoro} />;
      case "AI Study Planner":
        return (
          <StudyPlannerPage
            planner={planner}
            totalTasks={tasks.length}
            pendingTasks={stats.pending}
          />
        );
      case "Profile":
        return (
          <ProfilePage
            name={name}
            setName={setName}
            email={email}
            setEmail={setEmail}
            avatarUrl={avatarUrl}
            setAvatarUrl={setAvatarUrl}
            avatarError={avatarError}
            setAvatarError={setAvatarError}
            avatarLetter={avatarLetter}
          />
        );
      case "Settings":
        return <SettingsPage darkMode={darkMode} setDarkMode={setDarkMode} />;
      case "Dashboard":
      default:
        return (
          <DashboardPage
            name={name}
            tasks={tasks}
            today={today}
            stats={stats}
            focusLog={focusLog}
            onNavigate={setActivePage}
            taskHandlers={taskHandlers}
          />
        );
    }
  }

  // ===== LANDING / AUTH =====
  if (authPage === "landing") {
    return <LandingPage darkMode={darkMode} onNavigate={setAuthPage} />;
  }

  if (["login", "register", "forgot"].includes(authPage)) {
    return (
      <AuthPage
        key={authPage}
        mode={authPage}
        darkMode={darkMode}
        name={name}
        setName={setName}
        email={email}
        setEmail={setEmail}
        onNavigate={setAuthPage}
        onLogin={handleLogin}
        onRegister={enterApp}
      />
    );
  }

  // ===== APLIKASI UTAMA =====
  return (
    <div className={`app-layout ${darkMode ? "dark-mode" : ""}`}>
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        onLogout={handleLogout}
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
          avatarUrl={avatarError ? "" : avatarUrl}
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
          editError={editError}
        />

        <footer className="app-footer">Made with ✦ by OTWIZE Team</footer>
      </main>
    </div>
  );
}

export default App;
