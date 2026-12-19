import { useEffect, useState } from "react";

/**
 * State yang otomatis tersimpan di localStorage.
 * - raw: true  -> simpan sebagai string biasa (dipakai nama, email, avatar,
 *                 supaya kompatibel dengan data lama).
 * - Aman dari error kuota penuh / private mode (try/catch).
 */
export function useLocalStorage(key, initialValue, { raw = false } = {}) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      if (saved === null) return initialValue;
      return raw ? saved : JSON.parse(saved);
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      if (raw && value === "") {
        localStorage.removeItem(key);
        return;
      }
      localStorage.setItem(key, raw ? String(value) : JSON.stringify(value));
    } catch (err) {
      console.warn(`Gagal menyimpan "${key}" ke localStorage:`, err);
    }
  }, [key, value, raw]);

  return [value, setValue];
}
