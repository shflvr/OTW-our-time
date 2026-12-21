import { useEffect, useRef, useState } from "react";
import "./Cat.css";

/**
 * Mata kucing: pupil mengikuti kursor/sentuhan (kalau track = true)
 * dan berkedip acak.
 */
export function useCatEyes(stageRef, track = true) {
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [blink, setBlink] = useState(false);

  useEffect(() => {
    if (!track) {
      setLook({ x: 0, y: 2.5 });
      return undefined;
    }

    let frame = 0;
    function onMove(e) {
      const point = e.touches ? e.touches[0] : e;
      if (!point || !stageRef.current) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (!stageRef.current) return;
        const rect = stageRef.current.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height * 0.45;
        const dx = point.clientX - cx;
        const dy = point.clientY - cy;
        const dist = Math.hypot(dx, dy) || 1;
        const reach = Math.min(1, dist / 220);
        setLook({ x: (dx / dist) * 5 * reach, y: (dy / dist) * 4 * reach });
      });
    }

    window.addEventListener("mousemove", onMove);
    window.addEventListener("touchmove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("touchmove", onMove);
    };
  }, [stageRef, track]);

  useEffect(() => {
    let timer;
    let inner;
    function schedule() {
      timer = setTimeout(() => {
        setBlink(true);
        inner = setTimeout(() => setBlink(false), 140);
        schedule();
      }, 2200 + Math.random() * 3200);
    }
    schedule();
    return () => {
      clearTimeout(timer);
      clearTimeout(inner);
    };
  }, []);

  return { look, blink };
}

/** Hati yang melayang naik. */
export function useHearts() {
  const [hearts, setHearts] = useState([]);
  const idRef = useRef(0);

  function spawn(count = 1) {
    const fresh = Array.from({ length: count }, (_, i) => ({
      id: ++idRef.current,
      left: 22 + Math.random() * 56,
      delay: i * 0.14,
    }));
    setHearts((h) => [...h.slice(-10), ...fresh]);
    setTimeout(
      () => setHearts((h) => h.filter((x) => !fresh.some((f) => f.id === x.id))),
      1500 + count * 140
    );
  }

  return { hearts, spawn };
}

export function CatHearts({ hearts }) {
  return (
    <div className="cat-hearts" aria-hidden="true">
      {hearts.map((h) => (
        <span
          key={h.id}
          className="cat-heart"
          style={{ left: `${h.left}%`, animationDelay: `${h.delay}s` }}
        >
          💗
        </span>
      ))}
    </div>
  );
}

/**
 * Gambar kucing. mood: idle | happy | eat | sleep | cheer
 */
export default function CatSvg({ mood = "idle", look = { x: 0, y: 0 }, blink = false }) {
  const squint = mood === "happy" || mood === "eat" || mood === "cheer";

  return (
    <svg viewBox="0 0 240 270" className={`cat-svg cat-${mood}`} aria-hidden="true">
      {/* ekor */}
      <g className="cat-tail">
        <path
          d="M168 232 C214 232 232 190 214 150 C208 136 220 128 226 140"
          fill="none"
          stroke="#f4a259"
          strokeWidth="18"
          strokeLinecap="round"
        />
        <path
          d="M222 146 C226 138 224 134 226 140"
          fill="none"
          stroke="#b8651b"
          strokeWidth="18"
          strokeLinecap="round"
        />
      </g>

      {/* badan */}
      <g className="cat-body">
        <ellipse cx="120" cy="212" rx="60" ry="50" fill="#f4a259" />
        <ellipse cx="120" cy="222" rx="34" ry="30" fill="#fde7c8" />
        <ellipse cx="92" cy="254" rx="16" ry="10" fill="#fde7c8" stroke="#e8923f" strokeWidth="2" />
        <ellipse cx="148" cy="254" rx="16" ry="10" fill="#fde7c8" stroke="#e8923f" strokeWidth="2" />
        <path d="M86 254 v-4 M92 255 v-5 M98 254 v-4" stroke="#e8923f" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M142 254 v-4 M148 255 v-5 M154 254 v-4" stroke="#e8923f" strokeWidth="1.6" strokeLinecap="round" />
      </g>

      {/* kepala */}
      <g className="cat-head">
        <g className="cat-ear-left">
          <polygon points="66,92 70,34 112,66" fill="#f4a259" />
          <polygon points="76,82 78,52 100,68" fill="#f7b7a3" />
        </g>
        <g className="cat-ear-right">
          <polygon points="174,92 170,34 128,66" fill="#f4a259" />
          <polygon points="164,82 162,52 140,68" fill="#f7b7a3" />
        </g>

        <ellipse cx="120" cy="124" rx="64" ry="56" fill="#f4a259" />
        <path d="M120 70 v16 M106 73 l3 13 M134 73 l-3 13" stroke="#d9822b" strokeWidth="5" strokeLinecap="round" />

        <ellipse cx="80" cy="142" rx="11" ry="8" fill="#f28b82" opacity="0.45" />
        <ellipse cx="160" cy="142" rx="11" ry="8" fill="#f28b82" opacity="0.45" />
        <ellipse cx="120" cy="146" rx="22" ry="16" fill="#fde7c8" />

        {/* mata */}
        {mood === "sleep" ? (
          <g fill="none" stroke="#3b2a20" strokeWidth="4.5" strokeLinecap="round">
            <path d="M85 121 Q98 132 111 121" />
            <path d="M129 121 Q142 132 155 121" />
          </g>
        ) : squint ? (
          <g fill="none" stroke="#3b2a20" strokeWidth="4.5" strokeLinecap="round">
            <path d="M84 124 Q98 108 112 124" />
            <path d="M128 124 Q142 108 156 124" />
          </g>
        ) : (
          <g className={blink ? "cat-eyes blink" : "cat-eyes"}>
            <ellipse cx="98" cy="122" rx="13" ry="15" fill="#fff" />
            <ellipse cx="142" cy="122" rx="13" ry="15" fill="#fff" />
            <g transform={`translate(${look.x} ${look.y})`}>
              <circle cx="98" cy="123" r="8.5" fill="#2f2a26" />
              <circle cx="142" cy="123" r="8.5" fill="#2f2a26" />
              <circle cx="95" cy="119" r="3" fill="#fff" />
              <circle cx="139" cy="119" r="3" fill="#fff" />
            </g>
          </g>
        )}

        {/* hidung & mulut */}
        <path d="M113 138 Q120 134 127 138 Q120 148 113 138Z" fill="#e0707a" />
        {mood === "eat" ? (
          <ellipse className="cat-chew" cx="120" cy="156" rx="7" ry="6" fill="#8a3b3b" />
        ) : mood === "cheer" ? (
          <path d="M107 150 Q120 170 133 150 Q120 154 107 150Z" fill="#8a3b3b" />
        ) : mood === "sleep" ? (
          <path d="M113 150 Q120 154 127 150" fill="none" stroke="#8a4b3b" strokeWidth="2.6" strokeLinecap="round" />
        ) : (
          <path
            d="M120 147 Q114 156 106 151 M120 147 Q126 156 134 151"
            fill="none"
            stroke="#8a4b3b"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        )}

        {/* kumis */}
        <g stroke="#fff6e8" strokeWidth="2" strokeLinecap="round" opacity="0.95">
          <path d="M96 148 L58 142 M96 154 L60 158" />
          <path d="M144 148 L182 142 M144 154 L180 158" />
        </g>
      </g>

      {/* ikan snack */}
      {mood === "eat" && (
        <g className="cat-fish">
          <ellipse cx="120" cy="190" rx="20" ry="9" fill="#7fb7e6" />
          <polygon points="138,190 154,180 154,200" fill="#5a9bd0" />
          <circle cx="108" cy="188" r="2.4" fill="#1c2935" />
        </g>
      )}

      {/* zzz */}
      {mood === "sleep" && (
        <g className="cat-zzz" fill="#6f8aa6" fontWeight="800" fontFamily="inherit">
          <text className="z1" x="180" y="70" fontSize="26">z</text>
          <text className="z2" x="198" y="46" fontSize="32">z</text>
          <text className="z3" x="218" y="18" fontSize="38">Z</text>
        </g>
      )}
    </svg>
  );
}
