import { useEffect, useRef, useState } from "react";
import { api, API_BASE, getToken } from "../utils/api";

/** Muat data dari MySQL setelah login, lalu simpan tiap ada perubahan. */
export function useCloudSync({ active, data, apply, onExpired }) {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const queue = useRef(Promise.resolve());
  const body = JSON.stringify(data);
  const enabled = Boolean(API_BASE && active && getToken());

  function fail(err) {
    if (err.status === 401) onExpired();
    else setError("Gagal terhubung ke database. Perubahan belum tersimpan.");
  }

  // Simpan berurutan supaya data lama tidak menimpa data baru
  function save() {
    queue.current = queue.current
      .catch(() => {})
      .then(() => api("/data", "PUT", JSON.parse(body)))
      .then(() => setError(""));
    return queue.current;
  }

  useEffect(() => {
    if (!enabled) return setReady(false);
    let cancelled = false;
    api("/data")
      .then((remote) => {
        if (cancelled) return;
        apply(remote);
        setError("");
        setReady(true);
      })
      .catch(fail);
    return () => { cancelled = true; };
  }, [enabled]);

  useEffect(() => {
    if (!enabled || !ready) return;
    const timer = setTimeout(() => save().catch(fail), 600);
    return () => clearTimeout(timer);
  }, [body, ready]);

  return { loading: enabled && !ready, error, flush: () => (ready ? save() : Promise.resolve()) };
}
