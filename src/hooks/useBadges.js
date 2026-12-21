import { useEffect, useRef, useState } from "react";
import { useLocalStorage } from "./useLocalStorage";
import { BADGES, getProfileTotals } from "../utils/profileStats";
import { getLocalDateString } from "../utils/dateUtils";

/**
 * Badge yang sudah terbuka disimpan permanen: { idBadge: "2026-12-21" }.
 * Menghapus tugas tidak akan mengunci badge lagi.
 * `fresh` = badge yang baru terbuka (untuk toast); badge lama dibuka tanpa toast.
 */
export function useBadges(tasks, focusLog) {
  const [unlocked, setUnlocked] = useLocalStorage("otwize-badges", {});
  const [fresh, setFresh] = useState([]);
  // Badge yang sudah "dikenal" sesi ini. null = belum dihitung (render pertama dibuka diam-diam).
  const known = useRef(null);

  useEffect(() => {
    const totals = getProfileTotals(tasks, focusLog);
    const earned = BADGES.filter((b) => (totals[b.key] || 0) >= b.target && !unlocked[b.id]);
    if (!earned.length) {
      if (!known.current) known.current = new Set(Object.keys(unlocked));
      return;
    }

    const today = getLocalDateString();
    setUnlocked((prev) => {
      const next = { ...prev };
      earned.forEach((b) => {
        if (!next[b.id]) next[b.id] = today;
      });
      return next;
    });

    const isFirst = known.current === null;
    if (isFirst) known.current = new Set();
    const brandNew = earned.filter((b) => !known.current.has(b.id));
    earned.forEach((b) => known.current.add(b.id));
    if (!isFirst && brandNew.length) setFresh(brandNew);
  }, [tasks, focusLog, unlocked, setUnlocked]);

  useEffect(() => {
    if (!fresh.length) return;
    const timer = setTimeout(() => setFresh([]), 6000);
    return () => clearTimeout(timer);
  }, [fresh]);

  return { unlocked, setUnlocked, fresh, dismissFresh: () => setFresh([]) };
}
