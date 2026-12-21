import { useLocalStorage } from "./useLocalStorage";
import { getLocalDateString } from "../utils/dateUtils";

/** Catatan menit fokus per tanggal: { "2026-12-19": 50 } */
export function useFocusLog() {
  const [focusLog, setFocusLog] = useLocalStorage("otwize-focus-log", {});

  const addFocusMinutes = (minutes) => {
    const key = getLocalDateString();
    setFocusLog((prev) => ({ ...prev, [key]: (prev[key] || 0) + minutes }));
  };

  return [focusLog, addFocusMinutes, setFocusLog];
}