const menuItems = [
  { label: "Dashboard", icon: "▦" },
  { label: "My Tasks", icon: "✓" },
  { label: "Calendar", icon: "▣" },
  { label: "Pomodoro", icon: "🍅" },
  { label: "AI Study Planner", icon: "✦" },
];
const otherItems = [
  { label: "Profile", icon: "◉" },
  { label: "Settings", icon: "⚙" },
];

export default function Sidebar({ activePage, setActivePage, onLogout }) {
  return (
    <aside className="sidebar">
        <button
          className="brand sidebar-brand"
          onClick={() => setActivePage("Dashboard")}
        >
          <span className="brand-mark">o.</span>
          OTWIZE
        </button>

        <div className="sidebar-label">MENU</div>

        <nav className="sidebar-menu">
          {menuItems.map((item) => (
            <button
              key={item.label}
              className={`menu-item ${
                activePage === item.label ? "active" : ""
              }`}
              onClick={() => setActivePage(item.label)}
            >
              <span className="menu-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-label other-label">PREFERENCES</div>

        <nav className="sidebar-menu">
          {otherItems.map((item) => (
            <button
              key={item.label}
              className={`menu-item ${
                activePage === item.label ? "active" : ""
              }`}
              onClick={() => setActivePage(item.label)}
            >
              <span className="menu-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <span>✦</span>
            <strong>Little steps matter.</strong>
            <p>Keep showing up for yourself.</p>
          </div>

          <button
            className="menu-item logout-btn"
            onClick={onLogout}
          >
            <span className="menu-icon">↪</span>
            Logout
          </button>
        </div>
          </aside>
  );
}
