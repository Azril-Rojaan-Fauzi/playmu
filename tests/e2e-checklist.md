# PlayMU End-to-End (E2E) Integration & Resilience Checklist

Panduan pengujian manual menyeluruh untuk memastikan seluruh alur siswa, alur guru, keamanan privasi, serta ketahanan jaringan (*offline / slow 3G*) berjalan lancar sebelum rilis.

---

## 1. Skenario Siswa Lengkap (Student Flow)

- [ ] **Onboarding (`/join`)**:
  - Buka `/join` -> Isi **Nama Lengkap**, pilih **Jenjang Kelas** (`VII` / `VIII` / `IX`), dan pilih **Gerbang Belajar Awal** (`Al-Islam` / `Kemuhammadiyahan`).
  - Klik **Mulai Petualangan** -> Pastikan langsung masuk ke `/adventure` tanpa perlu kode kelas dan tanpa error.
  - Kembali ke `/join` -> Pastikan banner **Auto-Resume** muncul dan dapat melanjutkan sesi sebelumnya.
- [ ] **Dashboard Murid & Pembatasan Kelas/Portal (`/adventure`)**:
  - Pastikan peta hanya menampilkan modul untuk **jenjang kelas** dan **portal** yang dipilih saat onboarding (tidak ada tombol ganti jenjang/portal lain).
  - Klik tombol **Materi** -> Pastikan daftar materi yang tampil sesuai kelas & portal terpilih.
  - Klik tombol **Quiz Diikuti** -> Pastikan daftar kuis menampilkan riwayat kuis yang sudah diikuti pada kelas & portal terpilih, lengkap dengan tombol **Tinjau Ulang**.
- [ ] **Penautan Kode Kelas di Dashboard**:
  - Klik **Masukkan Kode Kelas** -> Uji kode salah -> Pastikan muncul pesan error yang jelas.
  - Masukkan 6 digit kode kelas aktif dari guru -> Pastikan sesi tertaut ke kelas guru dan progres belajar mandiri termigrasi ke database.
- [ ] **Materi & Arena Tantangan**:
  - Buka materi di `/module/[id]` -> Baca ringkasan & hikmah -> Klik lanjut tantangan.
  - Selesaikan kuis mode **Siapa Cepat** dan **Siapa Tepat** -> Pastikan SFX dapat di-mute/unmute dari pojok kanan atas `StudentHeader`.
  - Buka **Peti Misteri** (*Mystery Chest*) dan **Kartu Kasus** (*Case Card*) -> Pastikan poin ganda & lencana terbuka.
  - Buka `/adventure/achievements` atau `/achievement/[sessionId]` -> Pastikan poin, XP, lencana, dan pesan motivasi guru tampil, serta **tidak ada leaderboard publik** yang bocor.

---

## 2. Skenario Guru Lengkap (Teacher Flow)

- [ ] **Autentikasi Guru (`/teacher/login`)**:
  - Daftar / masuk menggunakan akun guru -> Pastikan diarahkan langsung ke `/teacher/dashboard` tanpa *hydration error*.
- [ ] **Manajemen Kelas (`/teacher/dashboard` & `/teacher/class/[id]`)**:
  - Buat kelas baru -> Pastikan kode akses 6 digit acak terbuat.
  - Klik **Salin Kode** -> Pastikan kode 6 digit tersalin ke clipboard.
- [ ] **Live Classroom Radar (`/teacher/class/[id]`)**:
  - Buka halaman detail kelas saat siswa sedang belajar -> Pastikan status **Live Realtime Aktif** menyala.
  - Pastikan kartu siswa otomatis muncul & berubah status (*Aktif Membaca* -> *Mengerjakan Kuis* -> *Selesai Misi*).
  - Uji **Stuck Alert**: Siswa salah menjawab soal yang sama `>= 3` kali atau diam `> 3 menit` -> Pastikan kartu siswa berkedip oranye dengan label *"Butuh Pendampingan Guru"*.
- [ ] **Rekapitulasi Nilai & Ekspor CSV (`/teacher/class/[id]/reports`)**:
  - Uji filter gerbang (**Semua**, **Al-Islam**, **Kemuhammadiyahan**) dan pencarian nama siswa.
  - Periksa bagian **Analisis Butir Soal** untuk melihat soal dengan kesalahan terbanyak.
  - Klik **Unduh Laporan Nilai (CSV/Excel)** -> Buka file `.csv` di Microsoft Excel / Google Sheets dan pastikan seluruh karakter terbaca rapi (UTF-8 with BOM).

---

## 3. Ketahanan Jaringan (*Offline / Slow 3G Resilience*)

- [ ] Buka Chrome DevTools -> Tab **Network** -> Ubah throttling ke **Slow 3G** lalu **Offline**.
- [ ] Pastikan materi yang sudah dibuka tetap terbaca tanpa crash.
- [ ] Jawab tantangan kuis saat kondisi **Offline**:
  - Pastikan aplikasi tidak crash/error layar putih.
  - Pastikan indikator status koneksi di `StudentHeader` berubah menjadi merah (`WifiOff`).
  - Pastikan data jawaban masuk ke `localStorage` (`playmu_pending_sync`).
- [ ] Kembalikan throttling ke **No throttling (Online)**:
  - Pastikan antrean di `playmu_pending_sync` otomatis terkirim ke Supabase (`flushPendingSubmissions`) dan terhapus dari antrean.
