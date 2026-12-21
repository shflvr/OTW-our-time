import { useEffect, useRef, useState } from "react";
import CatSvg, { CatHearts, useCatEyes, useHearts } from "./pages/CatSvg";
import "./WizzyFloat.css";

const LINES = [
  "Mau susun jadwal? Tanya Wizzy 🐾",
  "Bingung mulai dari mana? Aku bantu atur jadwalnya ✨",
  "Klik aku buat buka AI Study Planner 📅",
];

/** Wizzy melayang di kanan bawah; mengikuti scroll (agak "tertinggal" lalu kembali) dan membuka AI Study Planner. */
export default function WizzyFloat({ onOpen }) {
  const [hidden, setHidden] = useState(false);
  const [hover, setHover] = useState(false);
  const [bubble, setBubble] = useState(LINES[0]);
  const [bubbleOn, setBubbleOn] = useState(true);
  const [lift, setLift] = useState(0);

  const stageRef = useRef(null);
  const { look, blink } = useCatEyes(stageRef, true);
  const { hearts, spawn } = useHearts();

  // Balon muncul sebentar, lalu muncul lagi tiap 30 detik dengan kalimat berbeda
  useEffect(() => {
    let i = 0;
    let hideTimer;
    function show() {
      setBubble(LINES[i % LINES.length]);
      i += 1;
      setBubbleOn(true);
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => setBubbleOn(false), 6000);
    }
    show();
    const id = setInterval(show, 30000);
    return () => {
      clearInterval(id);
      clearTimeout(hideTimer);
    };
  }, []);

  // Ikut scroll: terseret sedikit searah gulir, lalu kembali dengan pantulan
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    let last = window.scrollY;
    let dragged = 0; // total gulir sejak terakhir berhenti
    let settle;
    function onScroll() {
      const y = window.scrollY;
      dragged += y - last;
      last = y;
      setLift(Math.max(-34, Math.min(34, -dragged * 0.5)));
      clearTimeout(settle);
      settle = setTimeout(() => {
        dragged = 0;
        setLift(0);
      }, 140);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      clearTimeout(settle);
    };
  }, []);

  if (hidden) return null;

  function enter() {
    setHover(true);
    spawn(2);
  }

  return (
    <div
      className="wizzy-float"
      style={{
        transform: `translateY(${lift}px)`,
        // terseret cepat saat scroll, kembali dengan pantulan setelah berhenti
        transition: lift ? "transform 0.12s ease-out" : "transform 0.6s cubic-bezier(0.34, 1.8, 0.64, 1)",
      }}
    >
      <div className={`cat-bubble wizzy-bubble ${bubbleOn || hover ? "on" : ""}`} role="status">
        {hover ? "Klik aku, kita susun jadwalmu! 💕" : bubble}
      </div>

      <div className="cat-stage wizzy-stage" ref={stageRef}>
        <button
          type="button"
          className="wizzy-close"
          onClick={() => setHidden(true)}
          aria-label="Sembunyikan Wizzy"
          title="Sembunyikan"
        >
          ×
        </button>
        <button
          type="button"
          className="cat-hit"
          onClick={onOpen}
          onMouseEnter={enter}
          onMouseLeave={() => setHover(false)}
          onFocus={() => setHover(true)}
          onBlur={() => setHover(false)}
          aria-label="Tanya Wizzy: buka AI Study Planner"
        >
          <CatSvg mood={hover ? "happy" : "idle"} look={look} blink={blink} />
        </button>
        <CatHearts hearts={hearts} />
      </div>
    </div>
  );
}
