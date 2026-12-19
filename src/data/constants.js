// Data awal dan konfigurasi aplikasi OTWIZE.
export const initialTasks = [
  {
    id: 1,
    title: "Mengerjakan tugas Algoritma",
    time: "09.00 - 10.30",
    tag: "Academic",
    deadline: "2026-12-19",
    done: false,
  },
  {
    id: 2,
    title: "Meeting organisasi",
    time: "11.00 - 12.00",
    tag: "Organization",
    deadline: "2026-12-20",
    done: false,
  },
  {
    id: 3,
    title: "Belajar React",
    time: "15.00 - 16.00",
    tag: "Personal",
    deadline: "2026-12-21",
    done: true,
  },
];

export const pomodoroModes = {
  Focus: 25 * 60,
  "Short Break": 5 * 60,
  "Long Break": 15 * 60,
};

// KALENDER HARI LIBUR INDONESIA TAHUN 2026
// Sumber tanggal libur nasional dan cuti bersama: SKB 3 Menteri Tahun 2026.
export const indonesiaHolidays2026 = [
  { date: "2026-01-01", name: "Tahun Baru 2026 Masehi", type: "national" },
  { date: "2026-01-16", name: "Isra Mikraj Nabi Muhammad SAW", type: "national" },
  { date: "2026-02-17", name: "Tahun Baru Imlek 2577 Kongzili", type: "national" },
  { date: "2026-03-19", name: "Hari Suci Nyepi Tahun Baru Saka 1948", type: "national" },
  { date: "2026-03-21", name: "Hari Raya Idulfitri 1447 H", type: "national" },
  { date: "2026-03-22", name: "Hari Raya Idulfitri 1447 H", type: "national" },
  { date: "2026-04-03", name: "Wafat Yesus Kristus", type: "national" },
  { date: "2026-04-05", name: "Kebangkitan Yesus Kristus (Paskah)", type: "national" },
  { date: "2026-05-01", name: "Hari Buruh Internasional", type: "national" },
  { date: "2026-05-14", name: "Kenaikan Yesus Kristus", type: "national" },
  { date: "2026-05-27", name: "Hari Raya Iduladha 1447 H", type: "national" },
  { date: "2026-05-31", name: "Hari Raya Waisak 2570 BE", type: "national" },
  { date: "2026-06-01", name: "Hari Lahir Pancasila", type: "national" },
  { date: "2026-06-16", name: "1 Muharam / Tahun Baru Islam 1448 H", type: "national" },
  { date: "2026-08-17", name: "Hari Kemerdekaan Republik Indonesia", type: "national" },
  { date: "2026-08-25", name: "Maulid Nabi Muhammad SAW", type: "national" },
  { date: "2026-12-25", name: "Kelahiran Yesus Kristus (Natal)", type: "national" },
];

// Cuti bersama Indonesia tahun 2026 (dibedakan dari libur nasional).
export const indonesiaCollectiveLeave2026 = [
  { date: "2026-02-16", name: "Cuti Bersama Tahun Baru Imlek", type: "collective" },
  { date: "2026-03-18", name: "Cuti Bersama Hari Suci Nyepi", type: "collective" },
  { date: "2026-03-20", name: "Cuti Bersama Idulfitri", type: "collective" },
  { date: "2026-03-23", name: "Cuti Bersama Idulfitri", type: "collective" },
  { date: "2026-03-24", name: "Cuti Bersama Idulfitri", type: "collective" },
  { date: "2026-05-15", name: "Cuti Bersama Kenaikan Yesus Kristus", type: "collective" },
  { date: "2026-05-28", name: "Cuti Bersama Iduladha", type: "collective" },
  { date: "2026-12-24", name: "Cuti Bersama Natal", type: "collective" },
];

// Peringatan internasional bertanggal tetap.
// Ini adalah hari peringatan, bukan otomatis hari libur kerja/sekolah.
export const internationalObservances = [
  { month: 1, day: 4, name: "Hari Braille Sedunia" },
  { month: 1, day: 24, name: "Hari Pendidikan Internasional" },
  { month: 1, day: 26, name: "Hari Energi Bersih Internasional" },
  { month: 2, day: 2, name: "Hari Lahan Basah Sedunia" },
  { month: 2, day: 11, name: "Hari Perempuan dan Anak Perempuan dalam Sains" },
  { month: 2, day: 21, name: "Hari Bahasa Ibu Internasional" },
  { month: 3, day: 8, name: "Hari Perempuan Internasional" },
  { month: 3, day: 20, name: "Hari Kebahagiaan Internasional" },
  { month: 3, day: 21, name: "Hari Internasional untuk Penghapusan Diskriminasi Rasial" },
  { month: 4, day: 7, name: "Hari Kesehatan Sedunia" },
  { month: 4, day: 22, name: "Hari Bumi" },
  { month: 4, day: 23, name: "Hari Buku dan Hak Cipta Sedunia" },
  { month: 5, day: 3, name: "Hari Kebebasan Pers Sedunia" },
  { month: 5, day: 15, name: "Hari Keluarga Internasional" },
  { month: 5, day: 22, name: "Hari Keanekaragaman Hayati Internasional" },
  { month: 6, day: 5, name: "Hari Lingkungan Hidup Sedunia" },
  { month: 6, day: 8, name: "Hari Laut Sedunia" },
  { month: 6, day: 20, name: "Hari Pengungsi Sedunia" },
  { month: 7, day: 30, name: "Hari Persahabatan Internasional" },
  { month: 8, day: 12, name: "Hari Pemuda Internasional" },
  { month: 9, day: 8, name: "Hari Aksara Internasional" },
  { month: 9, day: 21, name: "Hari Perdamaian Internasional" },
  { month: 10, day: 5, name: "Hari Guru Sedunia" },
  { month: 10, day: 10, name: "Hari Kesehatan Mental Sedunia" },
  { month: 10, day: 24, name: "Hari Perserikatan Bangsa-Bangsa" },
  { month: 11, day: 20, name: "Hari Anak Sedunia" },
  { month: 12, day: 1, name: "Hari AIDS Sedunia" },
  { month: 12, day: 3, name: "Hari Disabilitas Internasional" },
  { month: 12, day: 5, name: "Hari Relawan Internasional" },
  { month: 12, day: 10, name: "Hari Hak Asasi Manusia" },
  { month: 12, day: 18, name: "Hari Migran Internasional" },
  { month: 12, day: 20, name: "Hari Solidaritas Kemanusiaan Internasional" },
];

