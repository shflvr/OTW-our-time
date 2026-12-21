import { useEffect, useRef, useState } from "react";
import CatSvg, { CatHearts, useCatEyes, useHearts } from "./CatSvg";
import "./PomodoroCat.css";

const CAT_NAME = "Wizzy";

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

const FINISH_LINES = {
  focus: "Satu sesi kelar! Kamu keren 🎉 Istirahat dulu ya, aku bawain ikan 🐟",
  long: "Empat sesi beres! Kamu pantas dapat istirahat panjang 🎉",
  break: "Istirahat selesai, siap fokus lagi? 🍅",
};

const PET_LINES = ["Purrr… 😸", "Makasih! Lanjut semangat 💕", "Meow~ 🐾"];

// Kalimat berubah per tahap progres, bukan per detik, supaya tidak mengganggu fokus.
function focusLine({ running, progress }) {
  if (!running && progress > 0) return "Dijeda dulu ya. Lanjut kapan kamu siap 🐾";
  if (!running) return "Siap fokus? Pencet Start, aku temenin 🐱";
  if (progress < 10) return "Yuk mulai, aku jagain 👀";
  if (progress < 35) return "Pelan-pelan, kamu pasti bisa 💪";
  if (progress < 60) return "Sudah hampir setengah jalan 🐾";
  if (progress < 85) return "Dikit lagi, jangan kendor ya ✨";
  return "Tinggal sebentar! Semangat 🔥";
}

function breakLine({ running }) {
  return running ? "Zzz… istirahat dulu, aku ikut tidur 😴" : "Waktunya istirahat dulu ☕";
}

export default function PomodoroCat({ pomodoro, progress }) {
  const { mode, running, lastFinish } = pomodoro;
  const [burst, setBurst] = useState(null); // { mood, text }
  const burstTimer = useRef(null);
  const handledFinish = useRef(null);

  const isFocus = mode === "Focus";
  const calm = running && isFocus;

  const stageRef = useRef(null);
  const { look, blink } = useCatEyes(stageRef, !calm);
  const { hearts, spawn } = useHearts();

  function showBurst(next, ms) {
    clearTimeout(burstTimer.current);
    setBurst(next);
    burstTimer.current = setTimeout(() => setBurst(null), ms);
  }

  // Sesi baru selesai -> kucing heboh
  useEffect(() => {
    if (!lastFinish || handledFinish.current === lastFinish.at) return;
    handledFinish.current = lastFinish.at;
    if (Date.now() - lastFinish.at > 8000) return; // kejadian lama, abaikan
    showBurst({ mood: "cheer", text: FINISH_LINES[lastFinish.kind] }, 5200);
    spawn(lastFinish.kind === "break" ? 3 : 6);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastFinish]);

  useEffect(() => () => clearTimeout(burstTimer.current), []);

  function handlePet() {
    showBurst({ mood: "happy", text: pick(PET_LINES) }, 1600);
    spawn(2);
  }

  let mood = "idle";
  let text;
  if (burst) {
    mood = burst.mood;
    text = burst.text;
  } else if (isFocus) {
    text = focusLine({ running, progress });
  } else {
    mood = running ? "sleep" : "idle";
    text = breakLine({ running });
  }

  return (
    <div className="pomodoro-cat">
      <div className="cat-bubble" role="status" aria-live="polite">
        {text}
      </div>

      <div className="cat-stage" ref={stageRef}>
        <button
          type="button"
          className="cat-hit"
          onClick={handlePet}
          aria-label={`Elus ${CAT_NAME}`}
        >
          <CatSvg mood={mood} look={look} blink={blink} />
        </button>
        <CatHearts hearts={hearts} />
      </div>
    </div>
  );
}
