import { useEffect, useState } from "react";
import "./App.css";

import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import AgentChat from "./components/AgentChat";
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
import { DEFAULT_AVATAR_STYLE } from "./components/Avatar";
import { usePomodoro } from "./hooks/usePomodoro";
import { useStudyPlanner } from "./hooks/useStudyPlanner";
import { useTasks } from "./hooks/useTasks";
import { useBadges } from "./hooks/useBadges";
import { useCloudSync } from "./hooks/useCloudSync";
import { api, API_BASE, getToken, setToken } from "./utils/api";

function App() {
  // ===== NAVIGASI & TAMPILAN =====
  const [authPage, setAuthPage] = useState(API_BASE && getToken() ? "app" : "landing");
  const [activePage, setActivePage] = useState("Dashboard");
  const [darkMode, setDarkMode] = useLocalStorage("otwize-dark-mode", false);

  // ===== PROFIL =====
  const [name, setName] = useLocalStorage("otwize-name", "OTWIZE User", { raw: true });
  const [email, setEmail] = useLocalStorage("otwize-email", "", { raw: true });
  const [avatarUrl, setAvatarUrl] = useLocalStorage("otwize-avatar", "", { raw: true });
  const [avatarError, setAvatarError] = useState(false);
  const [avatarStyle, setAvatarStyle] = useLocalStorage("otwize-avatar-style", DEFAULT_AVATAR_STYLE);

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
  const [editRepeat, setEditRepeat] = useState("none");
  const [editError, setEditError] = useState("");

  function startEditTask(task) {
    const { start, end } = parseTimeRange(task.time);
    setEditingTask(task.id);
    setEditTitle(task.title);
    setEditTag(task.tag);
    setEditDeadline(task.deadline || "");
    setEditRepeat(task.repeat || "none");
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
      repeat: editRepeat,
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
    setDeleted(tasks.find((t) => t.id === id));
    deleteTask(id);
    setReadNotifications((prev) => prev.filter((taskId) => taskId !== id));
    if (editingTask === id) setEditingTask(null);
  }

  const [deleted, setDeleted] = useState(null);
  useEffect(() => {
    if (!deleted) return;
    const timer = setTimeout(() => setDeleted(null), 6000);
    return () => clearTimeout(timer);
  }, [deleted]);

  function undoDelete() {
    setTasks((prev) => [...prev, deleted].sort((a, b) => a.id - b.id));
    setDeleted(null);
  }

  const taskHandlers = {
    onFocus: (task) => {
      pomodoro.startFocus(task.title, task.id);
      setActivePage("Pomodoro");
    },
    onSubtasks: (id, subtasks) => updateTask(id, { subtasks }),
    onToggle: toggleTask,
    onEdit: startEditTask,
    onDelete: handleDeleteTask,
  };

  // ===== POMODORO & AI PLANNER =====
  const [focusLog, addFocusMinutes, setFocusLog] = useFocusLog();
  const { unlocked, setUnlocked, fresh: newBadges, dismissFresh } = useBadges(tasks, focusLog);
  const pomodoro = usePomodoro({
    onFocusComplete: (minutes, taskId) => {
      addFocusMinutes(minutes);
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, focusMinutes: (t.focusMinutes || 0) + minutes } : t))
      );
    },
  });

  // Pengingat deadline: sekali per hari untuk tiap tugas, selama aplikasi terbuka
  useEffect(() => {
    if (authPage !== "app" || window.Notification?.permission !== "granted") return;
    const key = `otwize-reminded-${todayString}`;
    const sent = JSON.parse(localStorage.getItem(key) || "[]");
    const fresh = tasks.filter((t) => isUrgent(t) && !sent.includes(t.id));
    if (!fresh.length) return;
    new Notification("OTWIZE: deadline dekat", { body: fresh.map((t) => t.title).join(", ") });
    localStorage.setItem(key, JSON.stringify([...sent, ...fresh.map((t) => t.id)]));
  }, [authPage, tasks, todayString]);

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
  function clearSession() {
    setToken(null);
    setTasks([]);
    setFocusLog({});
    setName("OTWIZE User");
    setEmail("");
    setAvatarUrl("");
    setAvatarStyle(DEFAULT_AVATAR_STYLE);
    setUnlocked({});
    setAuthPage("landing");
  }

  const sync = useCloudSync({
    active: authPage === "app",
    data: { name, avatar: avatarUrl, avatarStyle, badges: unlocked, tasks, focusLog },
    apply: (remote) => {
      setName(remote.name);
      setEmail(remote.email);
      setAvatarUrl(remote.avatar || "");
      setAvatarStyle(remote.avatarStyle || DEFAULT_AVATAR_STYLE);
      setUnlocked(remote.badges || {});
      setTasks(remote.tasks);
      setFocusLog(remote.focusLog);
    },
    onExpired: clearSession,
  });

  async function submitAuth(mode, password) {
    const { token } = await api(`/auth/${mode}`, "POST", { name, email, password });
    setToken(token);
    enterApp();
  }

  function enterApp() {
    setAuthPage("app");
    setActivePage("Dashboard");
  }

  function handleLogin(password) {
    if (API_BASE) return submitAuth("login", password);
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

  async function handleLogout() {
    pomodoro.pause();
    setShowNotifications(false);
    if (!API_BASE) return setAuthPage("landing");
    try {
      await sync.flush();
    } catch {
      if (!window.confirm("Perubahan terakhir belum tersimpan. Tetap logout?")) return;
    }
    clearSession();
  }

  // ===== HALAMAN AKTIF =====
  function renderActivePage() {
    switch (activePage) {
      case "My Tasks":
        return (
          <TasksPage
            tasks={tasks}
            onAdd={addTask}
            taskHandlers={taskHandlers}
            focusLog={focusLog}
            unlocked={unlocked}
          />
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
            agent={API_BASE && <AgentChat tasks={tasks} setTasks={setTasks} />}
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
            avatarStyle={avatarStyle}
            setAvatarStyle={setAvatarStyle}
            unlocked={unlocked}
            onNavigate={setActivePage}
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
        onRegister={(password) => (API_BASE ? submitAuth("register", password) : enterApp())}
      />
    );
  }

  // ===== APLIKASI UTAMA =====
  if (sync.loading) {
    return (
      <div className="auth-shell">
        <p>{sync.error || "Memuat data..."}</p>
        <button className="secondary-btn" onClick={clearSession}>Kembali</button>
      </div>
    );
  }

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
          avatarStyle={avatarStyle}
        />

        {sync.error && <div className="notice-message">{sync.error}</div>}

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
          editRepeat={editRepeat}
          setEditRepeat={setEditRepeat}
        />

        {deleted && (
          <div className="notice-message undo-toast">
            Tugas dihapus. <button className="text-btn" onClick={undoDelete}>Urungkan</button>
          </div>
        )}

        {newBadges.length > 0 && (
          <div className="notice-message badge-toast" role="status">
            🎉 Badge baru:{" "}
            {newBadges.length > 2
              ? `${newBadges.length} badge terbuka!`
              : newBadges.map((b) => `${b.icon} ${b.title}`).join(", ")}{" "}
            <button className="text-btn" onClick={dismissFresh}>Tutup</button>
          </div>
        )}

        <footer className="app-footer">Tim OTWIZE</footer>
      </main>
    </div>
  );
}

export default App;
