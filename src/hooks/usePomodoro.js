import { useState, useEffect } from "react";
import { pomodoroModes } from "../data/constants";
import { useLocalStorage } from "./useLocalStorage";

const SESSIONS_BEFORE_LONG_BREAK = 4;

const remainingSeconds = (endTime) =>
  Math.max(0, Math.ceil((endTime - Date.now()) / 1000));

/** Semua state & aksi Pomodoro dalam satu tempat. `running` = endTime terisi. */
export function usePomodoro() {
  const [mode, setMode] = useState("Focus");
  const [seconds, setSeconds] = useState(pomodoroModes.Focus);
  const [endTime, setEndTime] = useState(null);
  const [message, setMessage] = useState("");
  const [completedSessions, setCompletedSessions] = useLocalStorage(
    "otwize-pomodoro-sessions",
    0
  );
  const running = endTime !== null;

  function switchMode(nextMode, nextMessage = "") {
    setMode(nextMode);
    setSeconds(pomodoroModes[nextMode]);
    setEndTime(null);
    setMessage(nextMessage);
  }

  // Dipanggil sekali saat hitung mundur mencapai 0
  function handleFinish() {
    if (mode !== "Focus") {
      return switchMode("Focus", "Waktu istirahat selesai. Siap fokus kembali? 🍅");
    }
    const next = completedSessions + 1;
    setCompletedSessions(next);

    if (next % SESSIONS_BEFORE_LONG_BREAK === 0) {
      switchMode("Long Break", "Empat sesi fokus selesai! Saatnya istirahat panjang. 🎉");
    } else {
      switchMode("Short Break", "Sesi fokus selesai! Saatnya istirahat sebentar. ☕");
    }
  }

  useEffect(() => {
    if (!running) return;
    let finished = false; // guard lokal; interval dibersihkan saat endTime jadi null

    const tick = () => {
      const remaining = remainingSeconds(endTime);
      setSeconds(remaining);
      if (remaining === 0 && !finished) {
        finished = true;
        handleFinish();
      }
    };

    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endTime]);

  const start = () => {
    if (running) return;
    const total = seconds <= 0 ? pomodoroModes[mode] : seconds;
    setSeconds(total);
    setMessage("");
    setEndTime(Date.now() + total * 1000);
  };

  const pause = () => {
    if (endTime) setSeconds(remainingSeconds(endTime));
    setEndTime(null);
  };

  const reset = () => switchMode(mode);

  const startFocus = (nextMessage) => {
    setMode("Focus");
    setSeconds(pomodoroModes.Focus);
    setMessage(nextMessage);
    setEndTime(Date.now() + pomodoroModes.Focus * 1000);
  };

  const totalSeconds = pomodoroModes[mode];
  const progress = Math.min(100, Math.max(0, ((totalSeconds - seconds) / totalSeconds) * 100));

  return {
    mode, seconds, running, message, progress, completedSessions,
    changeMode: switchMode, start, pause, reset, startFocus,
  };
}