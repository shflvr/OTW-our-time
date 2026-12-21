# OTWIZE — Your Time, Optimized

Aplikasi web (PWA) perencana belajar dan produktivitas dengan **agen AI** yang bisa membaca tugas, mengecek jadwal bentrok, lalu **mengusulkan** perubahan jadwal. Tidak ada yang berubah sebelum pengguna menyetujuinya (*human-in-the-loop*). Dibuat untuk Tech League 2026 — Software Development (GDGoC IPB University).

## Fitur Utama

- **Agen AI (Gemini, function calling)**: alat `lihat_tugas`, `cek_bentrok`, `usulkan_tambah_tugas`, `usulkan_ubah_jadwal`, `usulkan_subtugas`; agen memecah permintaan jadi beberapa langkah (maks. 6 putaran).
- **Gerbang persetujuan**: setiap usulan agen tampil sebagai kartu yang bisa diedit, lalu **Setujui** atau **Tolak**. Keputusan dicatat di tabel `agent_proposals` dan `agent_audit_logs`.
- Tugas, kalender dengan hari libur Indonesia 2026–2027, Pomodoro, dan statistik mingguan.
- Login/registrasi (password di-*hash* dengan scrypt), data tersimpan di MySQL per akun.
- Mode gelap dan PWA yang bisa dipasang.

## Tech Stack

| Bagian | Teknologi |
|---|---|
| Frontend | React 18, Vite 6, vite-plugin-pwa |
| Backend | Node.js 22, Express 5, express-rate-limit, mysql2 |
| Database | MySQL / MariaDB |
| AI | Google Gemini API (`generateContent` dengan function calling) |

## Prasyarat Sistem

- Node.js 22 atau lebih baru
- MySQL/MariaDB (mis. XAMPP + phpMyAdmin untuk lokal)
- API key Gemini dari Google AI Studio

## Variabel Lingkungan

Salin `.env.example` → `.env` di dua tempat.

**Root (frontend)**

| Variabel | Fungsi |
|---|---|
| `VITE_API_BASE_URL` | URL backend. Kosong = mode lokal tanpa login dan tanpa agen LLM. Nilainya tertanam saat `npm run build`. |

**`src/backend/` (backend)**

| Variabel | Fungsi |
|---|---|
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Koneksi MySQL |
| `TOKEN_SECRET` | Kunci penanda tangan token login (`openssl rand -hex 32`) |
| `GEMINI_API_KEY` | API key Gemini |
| `GEMINI_MODEL`, `GEMINI_FALLBACK_MODEL` | Model utama dan cadangan |
| `ALLOWED_ORIGINS` | Domain frontend yang diizinkan (CORS), pisahkan dengan koma |
| `ADMIN_TOKEN` | Opsional, untuk `GET /api/agent/audit-logs` |

## Memulai

```bash
# 1. Database: import src/backend/schema.sql lewat phpMyAdmin (atau: mysql < schema.sql)

# 2. Backend
cd src/backend
cp .env.example .env      # isi TOKEN_SECRET dan GEMINI_API_KEY
npm install
npm start                 # http://localhost:3001

# 3. Frontend (terminal lain, di folder utama)
cp .env.example .env
npm install
npm run dev               # http://localhost:5173/OTW-our-time/
```

Jika database sudah dibuat dari versi lama, jalankan juga `src/backend/migrasi_fitur.sql` dan `src/backend/migrasi_proposal_user.sql`.

## Contoh Penggunaan

1. Daftar akun, lalu tambahkan beberapa tugas di **My Tasks**.
2. Buka **AI Study Planner** → kotak **Tanya agen OTWIZE**.
3. Ketik: `Atur jadwal hari ini dan cek yang bentrok`, atau tempel chat klien.
4. Agen menampilkan langkah yang dijalankan dan kartu usulan. Edit tanggal/jam bila perlu, lalu klik **Setujui** atau **Tolak**.

## Akun Demo

| Email | Password |
|---|---|
| `ISI_EMAIL_DEMO` | `ISI_PASSWORD_DEMO` |

(Data pada akun demo hanya data fiktif.)

## Lisensi dan Ucapan Terima Kasih

- Lisensi: MIT (ubah sesuai pilihan tim).
- Library utama: React (MIT), Vite (MIT), vite-plugin-pwa (MIT), Express (MIT), mysql2 (MIT), express-rate-limit (MIT), cors (MIT), dotenv (BSD-2-Clause).
- Font: Figtree dan Fraunces (SIL OFL) lewat Google Fonts.
- Alat bantu AI dalam pengembangan dideklarasikan pada Surat Pernyataan Orisinalitas.
