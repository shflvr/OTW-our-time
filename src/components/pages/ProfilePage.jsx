import { useState } from "react";
import Avatar from "../Avatar";
import AvatarCustomizer from "../profile/AvatarCustomizer";
import BadgeStrip from "../profile/BadgeStrip";

const AVATAR_SIZE = 256;

export default function ProfilePage({
  name,
  setName,
  email,
  setEmail,
  avatarUrl,
  setAvatarUrl,
  avatarError,
  setAvatarError,
  avatarLetter,
  avatarStyle,
  setAvatarStyle,
  unlocked,
  onNavigate,
}) {
  const [notice, setNotice] = useState("");

  function handleAvatarUpload(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setNotice("Pilih file gambar (JPG, PNG, atau WebP).");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = AVATAR_SIZE;
        canvas.height = AVATAR_SIZE;
        const ctx = canvas.getContext("2d");

        // Crop tengah jadi persegi
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        ctx.drawImage(img, sx, sy, side, side, 0, 0, AVATAR_SIZE, AVATAR_SIZE);

        setAvatarUrl(canvas.toDataURL("image/jpeg", 0.82));
        setNotice("Foto profil berhasil diperbarui!");
      };
      img.onerror = () => setNotice("Gambar tidak bisa dibaca. Coba file lain.");
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  }

  return (
    <>
      <div className="page-intro">
        <h1>My Profile</h1>
        <p>Kelola informasi profilmu di sini.</p>
      </div>

      <div className="profile-layout">
      <section className="panel profile-panel">
        <div className="profile-avatar-wrap">
          <Avatar
            url={avatarUrl && !avatarError ? avatarUrl : ""}
            onImageError={() => setAvatarError(true)}
            letter={avatarLetter}
            style={avatarStyle}
            size={96}
            alt={name}
          />
        </div>

        <div className="profile-avatar-actions">
          <label className="secondary-btn avatar-upload-btn">
            Upload Foto
            <input type="file" accept="image/*" onChange={handleAvatarUpload} hidden />
          </label>

          {avatarUrl && (
            <button
              type="button"
              className="text-btn"
              onClick={() => {
                setAvatarUrl("");
                setNotice("Foto profil dihapus.");
              }}
            >
              Hapus Foto
            </button>
          )}
        </div>

        <h2>{name}</h2>
        <p>{email || "Belum ada email"}</p>

        <form
          className="profile-form"
          onSubmit={(e) => {
            e.preventDefault();
            setNotice("Profil berhasil diperbarui!");
          }}
        >
          <label htmlFor="profile-name">Full name</label>
          <input
            id="profile-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <label htmlFor="profile-email">Email</label>
          <input
            id="profile-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <button className="primary-btn" type="submit">
            Save Changes →
          </button>

          {notice && <p className="notice-message">{notice}</p>}
        </form>

        <p className="helper-text">
          Perubahan profil &amp; foto tersimpan di browser ini.
        </p>
      </section>

      <div className="profile-side">
        <AvatarCustomizer
          avatarStyle={avatarStyle}
          setAvatarStyle={setAvatarStyle}
          photoUrl={avatarUrl && !avatarError ? avatarUrl : ""}
          letter={avatarLetter}
        />
        <BadgeStrip unlocked={unlocked} onNavigate={onNavigate} />
      </div>
      </div>
    </>
  );
}
