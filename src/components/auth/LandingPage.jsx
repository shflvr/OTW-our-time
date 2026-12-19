export default function LandingPage({ darkMode, onNavigate }) {
  return (
    <div className={`auth-shell landing-shell ${darkMode ? "dark-mode" : ""}`}>
      <nav className="landing-nav">
        <button className="brand" onClick={() => onNavigate("landing")}>
          <span className="brand-mark">o.</span>
          OTWIZE
        </button>

        <div className="landing-nav-links">
          <button onClick={() => onNavigate("login")}>Login</button>
          <button className="nav-cta" onClick={() => onNavigate("register")}>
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
            <button className="primary-btn" onClick={() => onNavigate("register")}>
              Get Started <span>→</span>
            </button>

            <button className="secondary-btn" onClick={() => onNavigate("login")}>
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
