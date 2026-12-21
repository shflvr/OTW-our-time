import "../progress/ProgressInsights.css";
import Avatar, { AVATAR_COLORS, AVATAR_EMOJIS, AVATAR_FRAMES } from "../Avatar";

export default function AvatarCustomizer({ avatarStyle, setAvatarStyle, photoUrl, letter }) {
  const hasPhoto = Boolean(photoUrl);
  const patch = (changes) => setAvatarStyle({ ...avatarStyle, ...changes });

  return (
    <section className="panel insight-card">
      <h3>Kustomisasi avatar</h3>
      <p className="insight-sub">
        {hasPhoto
          ? "Warna & emoji tampil kalau foto dihapus. Bingkai tetap tampil di foto."
          : "Pilih warna, emoji, dan bingkai. Tampil di profil dan topbar."}
      </p>

      <div className="avatar-preview">
        <Avatar url={photoUrl} letter={letter} style={avatarStyle} size={64} alt="Pratinjau avatar" />
        <span className="preview-name">Pratinjau</span>
      </div>

      <div className="custom-row">
        <span className="custom-label">Warna latar</span>
        <div className="swatch-list">
          {AVATAR_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              className={`swatch ${avatarStyle.bg === c ? "active" : ""}`}
              style={{ background: c }}
              onClick={() => patch({ bg: c })}
              aria-label={`Warna ${c}`}
              aria-pressed={avatarStyle.bg === c}
            />
          ))}
        </div>
      </div>

      <div className="custom-row">
        <span className="custom-label">Emoji</span>
        <div className="chip-list">
          <button
            type="button"
            className={`chip ${!avatarStyle.emoji ? "active" : ""}`}
            onClick={() => patch({ emoji: "" })}
          >
            Huruf
          </button>
          {AVATAR_EMOJIS.map((e) => (
            <button
              key={e}
              type="button"
              className={`chip chip-emoji ${avatarStyle.emoji === e ? "active" : ""}`}
              onClick={() => patch({ emoji: e })}
              aria-label={`Emoji ${e}`}
            >
              {e}
            </button>
          ))}
        </div>
      </div>

      <div className="custom-row">
        <span className="custom-label">Bingkai</span>
        <div className="chip-list">
          {AVATAR_FRAMES.map((f) => (
            <button
              key={f.id}
              type="button"
              className={`chip ${avatarStyle.frame === f.id ? "active" : ""}`}
              onClick={() => patch({ frame: f.id })}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
