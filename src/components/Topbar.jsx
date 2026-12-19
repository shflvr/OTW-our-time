export default function Topbar({ activePage, setActivePage, today, showNotifications, setShowNotifications, notificationCount, notifications, markAllAsRead, readNotifications, getDeadlineStatus, darkMode, setDarkMode, avatarLetter }) {
  return (
    <header className="topbar">
          <div>
            <span className="topbar-small">YOUR PRODUCTIVITY SPACE</span>
            <h2>{activePage}</h2>
          </div>

          <div className="topbar-right">
            <span className="topbar-date">
              {today.toLocaleDateString("id-ID", {
                weekday: "short",
                day: "numeric",
                month: "short",
              })}
            </span>

            <div className="notification-wrapper">
              <button
                className="notification-btn"
                onClick={() => setShowNotifications(!showNotifications)}
                title="Notifications"
                aria-label="Open notifications"
              >
                🔔
                {notificationCount > 0 && (
                  <span className="notification-badge">
                    {notificationCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="notification-dropdown">
                  <div className="notification-heading">
                    <h3>Notifications</h3>

                    {notificationCount > 0 && (
                      <button
                        className="mark-read-btn"
                        onClick={markAllAsRead}
                      >
                        Mark all as read
                      </button>
                    )}
                  </div>

                  {notifications.length > 0 ? (
                    notifications.map((task) => {
                      const isRead = readNotifications.includes(task.id);

                      return (
                        <div
                          className={`notification-item ${
                            isRead ? "read" : "unread"
                          }`}
                          key={task.id}
                        >
                          <span className="notification-icon">📌</span>

                          <div>
                            <strong>{task.title}</strong>
                            <p>{getDeadlineStatus(task.deadline)}</p>
                            <small>Deadline: {task.deadline}</small>

                            {isRead && (
                              <small className="read-label">
                                ✓ Sudah dibaca
                              </small>
                            )}
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="notification-empty">
                      <span>✨</span>
                      <p>All clear! Tidak ada deadline terdekat.</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              className="theme-btn"
              onClick={() => setDarkMode(!darkMode)}
              aria-label="Toggle dark mode"
            >
              {darkMode ? "☀️" : "🌙"}
            </button>

            <button
              className="topbar-avatar"
              onClick={() => setActivePage("Profile")}
            >
              {avatarLetter}
            </button>
          </div>
    </header>
  );
}
