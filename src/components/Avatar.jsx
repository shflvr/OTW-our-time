import "./Avatar.css";

export const AVATAR_COLORS = ["#2b78b0", "#e07a5f", "#3d9970", "#8e6bbf", "#d4a017", "#d6577b", "#4a5d73", "#14a3a3"];
export const AVATAR_FRAMES = [
  { id: "none", label: "Polos" },
  { id: "ring", label: "Cincin" },
  { id: "gold", label: "Emas" },
  { id: "rainbow", label: "Pelangi" },
  { id: "dashed", label: "Putus-putus" },
];
export const AVATAR_EMOJIS = ["🐱", "😺", "🦊", "🐼", "🐸", "🦉", "🚀", "📚", "🍅", "☕", "🌿", "⭐"];
export const DEFAULT_AVATAR_STYLE = { bg: AVATAR_COLORS[0], frame: "none", emoji: "" };

/** Avatar bersama (Profile & Topbar): foto > emoji > huruf, dengan warna latar & bingkai. */
export default function Avatar({ url, onImageError, letter, style = DEFAULT_AVATAR_STYLE, size = 38, alt = "Avatar" }) {
  const s = { ...DEFAULT_AVATAR_STYLE, ...style };
  return (
    <span className={`avatar avatar-frame-${s.frame}`} style={{ width: size, height: size, "--av-bg": s.bg }}>
      <span className="avatar-face" style={{ fontSize: size * (s.emoji && !url ? 0.5 : 0.4) }}>
        {url ? (
          <img src={url} alt={alt} className="avatar-img" onError={onImageError} />
        ) : (
          s.emoji || letter
        )}
      </span>
    </span>
  );
}
