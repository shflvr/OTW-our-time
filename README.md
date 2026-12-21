# OTWIZE — Your Time, Optimized

Aplikasi produktivitas dan perencana belajar (React + Vite, PWA). Tugas, kalender dengan hari libur Indonesia, Pomodoro, dan AI Study Planner dengan persetujuan manual (human-in-the-loop).

## Menjalankan

```bash
npm install
npm run dev        # http://localhost:5173/OTW-our-time/
npm run build      # build produksi ke dist/
npm run preview    # coba hasil build
npm run deploy     # build + publish ke GitHub Pages (branch gh-pages)
```

## Konfigurasi

Salin `.env.example` jadi `.env`:

| Variabel | Fungsi |
|---|---|
| `VITE_API_BASE_URL` | Alamat backend untuk `/api/agent/*`. Kosong = mode lokal (jadwal dibuat di browser). |

`base` di `vite.config.js` (`/OTW-our-time/`) harus sama dengan nama repo GitHub. Kalau repo diganti nama, ubah konstanta `BASE` di sana.

## Penyimpanan data

Tugas, profil, foto, pengaturan, dan log disimpan di `localStorage` browser, jadi tidak tersinkron antar perangkat. Login dan register masih simulasi (belum ada akun sungguhan).

## Backend (opsional)

GitHub Pages hanya hosting statis. Backend untuk AI planner harus di-host terpisah (Render, Railway, VPS) dengan HTTPS dan CORS yang mengizinkan domain Pages. Simpan kode backend dan `otwize.db` di folder/repo terpisah. Jangan di-commit (`*.db` sudah ada di `.gitignore`).

## Struktur

```
public/            icon PWA (any + maskable)
src/components/    Sidebar, Topbar, EditTaskModal, WeeklyStats
src/data/          data awal, hari libur 2026-2027, peringatan internasional
src/utils/         helper tanggal, tugas, planner
src/hooks/         useFocusLog
src/App.jsx        state utama, auth, dan render halaman
src/App.css        styling (tema Retro Riso, dark mode)
```

## Catatan

- Data hari libur nasional tersedia untuk 2026 dan 2027.
- Ikon PWA: `icon-192.png`, `icon-512.png`, dan `icon-maskable-512.png`.

## Database MySQL (XAMPP + phpMyAdmin)

Butuh Node.js 22 dan XAMPP.

1. Jalankan **Apache** dan **MySQL** di XAMPP.
2. Buka http://localhost/phpmyadmin, pilih **Import**, lalu pilih `src/backend/schema.sql`.
3. Di `src/backend`: salin `.env.example` jadi `.env`, isi `TOKEN_SECRET`, lalu `npm install` dan `npm start`.
4. Di folder utama: isi `.env` dengan `VITE_API_BASE_URL=http://localhost:3001`, lalu `npm install` dan `npm run dev`.
