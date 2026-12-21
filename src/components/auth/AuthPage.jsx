import { useState } from "react";

/**
 * Halaman login / register / forgot password.
 * mode: "login" | "register" | "forgot"
 */
export default function AuthPage({
  mode,
  darkMode,
  name,
  setName,
  email,
  setEmail,
  onNavigate,
  onLogin,
  onRegister,
}) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [notice, setNotice] = useState("");

  const isLogin = mode === "login";
  const isRegister = mode === "register";
  const isForgot = mode === "forgot";

  function goTo(page) {
    setNotice("");
    onNavigate(page);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (isForgot) {
      setNotice("Simulasi berhasil! Fitur kirim email akan dihubungkan nanti.");
      return;
    }

    if (isLogin) {
      if (!email.trim() || !password.trim()) {
        setNotice("Email dan password wajib diisi.");
        return;
      }
      await onLogin(password)?.catch((err) => setNotice(err.message));
      return;
    }

    if (!name.trim() || !email.trim() || !password.trim()) {
      setNotice("Semua kolom wajib diisi.");
      return;
    }
    if (password !== confirmPassword) {
      setNotice("Konfirmasi password belum sama.");
      return;
    }
    await onRegister(password)?.catch((err) => setNotice(err.message));
  }

  return (
    <div className={`auth-shell auth-page ${darkMode ? "dark-mode" : ""}`}>
      <button className="auth-brand brand" onClick={() => goTo("landing")}>
        <span className="brand-mark">o.</span>
        OTWIZE
      </button>

      <div className="auth-card">
        <button className="back-link" onClick={() => goTo("landing")}>
          ← Back to home
        </button>

        <div className="auth-heading">
          <span className="auth-icon">
            {isLogin ? "✦" : isRegister ? "✧" : "↗"}
          </span>

          <span className="eyebrow">
            {isLogin ? "WELCOME BACK" : isRegister ? "JOIN THE JOURNEY" : "NO WORRIES"}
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

        <form className="auth-form" onSubmit={handleSubmit}>
          {isRegister && (
            <>
              <label htmlFor="auth-name">Full name</label>
              <input
                id="auth-name"
                value={name === "OTWIZE User" ? "" : name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Masukkan nama kamu"
                required
              />
            </>
          )}

          <label htmlFor="auth-email">Email address</label>
          <input
            id="auth-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@email.com"
            required
          />

          {!isForgot && (
            <>
              <label htmlFor="auth-password">Password</label>
              <input
                id="auth-password"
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
              <label htmlFor="auth-confirm">Confirm password</label>
              <input
                id="auth-confirm"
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
              <button type="button" onClick={() => goTo("forgot")}>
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
          <button onClick={() => goTo(isLogin || isForgot ? "register" : "login")}>
            {isLogin ? "Sign up" : isRegister ? "Login" : "Back to login"}
          </button>
        </div>

        <p className="demo-note">
          {import.meta.env.VITE_API_BASE_URL ? "Akun tersimpan di database." : "Demo frontend · Account belum tersimpan ke database."}
        </p>
      </div>
    </div>
  );
}
