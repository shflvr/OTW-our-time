import pkg from "../../../package.json";

import { useState } from "react";

export default function SettingsPage({ darkMode, setDarkMode }) {
  const [permission, setPermission] = useState(window.Notification?.permission || "unsupported");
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
            role="switch"
            aria-checked={darkMode}
            aria-label="Toggle dark mode"
          >
            <span />
          </button>
        </div>

        <div className="setting-row">
          <div>
            <h3>Pengingat deadline</h3>
            <p>Muncul selama OTWIZE terbuka di browser.</p>
          </div>
          {permission === "default" ? (
            <button className="secondary-btn" onClick={() => Notification.requestPermission().then(setPermission)}>
              Aktifkan
            </button>
          ) : (
            <span className="version-label">
              {{ granted: "Aktif", denied: "Diblokir browser" }[permission] || "Tidak didukung"}
            </span>
          )}
        </div>

        <div className="setting-row">
          <div>
            <h3>Application</h3>
            <p>OTWIZE — Your Time, Optimized.</p>
          </div>
          <span className="version-label">Version {pkg.version}</span>
        </div>
      </section>
    </>
  );
}
