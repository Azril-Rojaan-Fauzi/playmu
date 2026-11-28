# Panduan Migrasi Database Supabase — PlayMU

Dokumen ini menjelaskan cara menjalankan skema database migrasi awal (`01_initial_schema.sql`) untuk aplikasi **PlayMU — The Islamic Learning Adventure**.

---

## 📋 Ringkasan Skema Database

Skema migrasi awal mencakup **7 tabel utama** yang dirancang berdasarkan spesifikasi PRD PlayMU:

1. **`teachers`**: Menyimpan profil guru yang otomatis tersinkronisasi dengan Supabase Auth (`auth.users`).
2. **`classes`**: Menyimpan data kelas yang dibuat oleh guru, lengkap dengan jenjang (`VII`, `VIII`, `IX`) dan kode akses unik 6-digit.
3. **`student_sessions`**: Sesi akses siswa yang ringan (cukup Nama + Kode Kelas tanpa registrasi password yang rumit).
4. **`learning_modules`**: Modul pembelajaran teks format Markdown, gambar, dan media untuk dua gerbang (*Al-Islam* & *Kemuhammadiyahan*).
5. **`challenges`**: Bank soal kuis, peti misteri (*mystery chest*), dan kartu kasus (*case card*), mendukung mode `siapa_cepat` dan `siapa_tepat` dengan kolom `hint_text`.
6. **`student_submissions`**: Rekam jejak jawaban siswa, jumlah percobaan (*attempt_count*), dan poin yang diperoleh.
7. **`student_badges`**: Koleksi lencana pencapaian siswa (*Knowledge Explorer*, *Critical Thinker*, *Islamic Character*, *History Adventurer*, *PlayMU Champion*).

---

## 🚀 Cara Menjalankan Migrasi

### Cara 1: Melalui Dashboard Web Supabase (Paling Mudah)
1. Buka [Supabase Dashboard](https://supabase.com/dashboard) dan pilih proyek Anda.
2. Di menu bilah samping kiri, klik **SQL Editor**.
3. Klik tombol **New Query**.
4. Salin seluruh isi file [`supabase/migrations/01_initial_schema.sql`](file:///d:/Projects/Next-js/playmu/supabase/migrations/01_initial_schema.sql).
5. Tempelkan ke dalam editor SQL dan klik tombol hijau **Run** (atau tekan `Ctrl + Enter`).
6. Pastikan muncul pesan sukses: *"Success. No rows returned"*.
7. Buka menu **Table Editor** untuk melihat ketujuh tabel telah siap digunakan.

---

### Cara 2: Melalui Supabase CLI
Jika Anda sudah menghubungkan proyek lokal dengan Supabase CLI:
```bash
npx supabase db push
```

---

## 🔒 Kebijakan Keamanan (Row Level Security / RLS)
* **Tabel Guru & Kelas:** Diproteksi ketat hanya untuk guru yang login dengan ID pemilik kelas terkait.
* **Tabel Modul & Soal:** Dapat dibaca publik oleh siswa untuk pengerjaan kuis, dan hanya dapat diedit oleh guru yang terautentikasi.
* **Tabel Sesi Siswa & Jawaban:** Mengizinkan *insert* dan *select* terbuka untuk siswa dengan kode kelas valid tanpa perlu membuat akun email.
* **Trigger Otomatis:** Saat guru pertama kali mendaftar/login melalui Supabase Auth, trigger `on_auth_user_created` otomatis menambahkan baris profil ke tabel `public.teachers`.
