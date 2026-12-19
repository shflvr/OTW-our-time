import { useState, useEffect } from "react";

/** useState yang otomatis tersimpan di localStorage (aman terhadap JSON rusak). */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved !== null ? JSON.parse(saved) : initialValue;
    } catch {
      // Data lama (mis. nama/email) tersimpan sebagai teks biasa, bukan JSON
      const raw = localStorage.getItem(key);
      return typeof initialValue === "string" && raw !== null ? raw : initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage penuh / diblokir: abaikan */
    }
  }, [key, value]);

  return [value, setValue];
}