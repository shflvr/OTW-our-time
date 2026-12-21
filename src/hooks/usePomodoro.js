import { useEffect, useRef, useState } from "react";
import { pomodoroModes } from "../data/constants";
import { useLocalStorage } from "./useLocalStorage";

export function usePomodoro({ onFocusComplete } = {}) {
  const [mode, setMode] = useState("Focus");
  const [seconds, setSeconds] = useState(pomodoroModes.Focus);
  const [running, setRunning] = useState(false);
  const [endTime, setEndTime] = useState(null);
  const [message, setMessage] = useState("");
  // Penanda sesi yang baru selesai: { kind: "focus" | "long" | "break", at }
  const [lastFinish, setLastFinish] = useState(null);
  const [completedSessions, setCompletedSessions] = useLocalStorage(
    "otwize-pomodoro-sessions",
    0
  );

  const taskIdRef = useRef(null);
  const finishedRef = useRef(false);
  const sessionsRef = useRef(completedSessions);
  const onCompleteRef = useRef(onFocusComplete);
  sessionsRef.current = completedSessions;
  onCompleteRef.current = onFocusComplete;

  useEffect(() => {
    if (!running || !endTime) return;

    function finish() {
      finishedRef.current = true;
      setRunning(false);
      setEndTime(null);

      if (mode === "Focus") {
        onCompleteRef.current?.(Math.round(pomodoroModes.Focus / 60), taskIdRef.current);

        const next = sessionsRef.current + 1;
        setCompletedSessions(next);

        if (next % 4 === 0) {
          setLastFinish({ kind: "long", at: Date.now() });
          setMode("Long Break");
          setSeconds(pomodoroModes["Long Break"]);
          setMessage("Empat sesi fokus selesai! Saatnya istirahat panjang. 🎉");
        } else {
          setLastFinish({ kind: "focus", at: Date.now() });
          setMode("Short Break");
          setSeconds(pomodoroModes["Short Break"]);
          setMessage("Sesi fokus selesai! Saatnya istirahat sebentar. ☕");
        }
      } else {
        setLastFinish({ kind: "break", at: Date.now() });
        setMode("Focus");
        setSeconds(pomodoroModes.Focus);
        setMessage("Waktu istirahat selesai. Siap fokus kembali? 🍅");
      }
    }

    function tick() {
      const remaining = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
      setSeconds(remaining);
      if (remaining <= 0 && !finishedRef.current) finish();
    }

    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [running, endTime, mode, setCompletedSessions]);

  function changeMode(nextMode) {
    taskIdRef.current = null;
    setRunning(false);
    setEndTime(null);
    finishedRef.current = false;
    setMode(nextMode);
    setSeconds(pomodoroModes[nextMode]);
    setMessage("");
  }

  function start() {
    if (running) return;
    const remaining = seconds <= 0 ? pomodoroModes[mode] : seconds;
    finishedRef.current = false;
    setSeconds(remaining);
    setEndTime(Date.now() + remaining * 1000);
    setMessage("");
    setRunning(true);
  }

  function pause() {
    if (endTime) {
      setSeconds(Math.max(0, Math.ceil((endTime - Date.now()) / 1000)));
    }
    setRunning(false);
    setEndTime(null);
  }

  function reset() {
    setRunning(false);
    setEndTime(null);
    finishedRef.current = false;
    setSeconds(pomodoroModes[mode]);
    setMessage("");
  }

  // Dipakai AI planner setelah user menyetujui usulan "mulai fokus"
  function startFocus(title, taskId = null) {
    taskIdRef.current = taskId;
    finishedRef.current = false;
    setMode("Focus");
    setSeconds(pomodoroModes.Focus);
    setEndTime(Date.now() + pomodoroModes.Focus * 1000);
    setRunning(true);
    setMessage(`Sesi fokus dimulai untuk: ${title || "tugas teratas"}`);
  }

  return {
    mode,
    seconds,
    running,
    message,
    completedSessions,
    lastFinish,
    changeMode,
    start,
    pause,
    reset,
    startFocus,
  };
}
