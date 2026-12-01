# Panduan Deployment Production — PlayMU

Panduan ini menjelaskan langkah-langkah menyiapkan **Supabase** dan men-deploy aplikasi **PlayMU - The Islamic Learning Adventure** ke **Vercel**.

---

## 1. Setup Project Supabase Baru

1. Masuk ke [Supabase Dashboard](https://supabase.com/dashboard) dan buat **New Project**.
2. Catat **Project URL** dan **Anon Public Key** dari menu **Project Settings → API**.
3. Jalankan SQL Schema & Seed Data secara berurutan di menu **SQL Editor**:
   - `supabase/migrations/01_initial_schema.sql` (membuat tabel `teachers`, `classes`, `student_sessions`, `learning_modules`, `challenges`, `student_submissions`, `student_badges`, RLS policies, dan trigger auto-sync guru).
   - `supabase/migrations/02_seed_curriculum.sql` (mengisi materi & tantangan awal untuk Kelas VII, VIII, dan IX pada Gerbang Al-Islam dan Kemuhammadiyahan).
4. **Aktifkan Realtime** (untuk *Live Classroom Radar*):
   - Buka **Database → Replication** (atau **Publications**).
   - Pastikan tabel `student_sessions` dan `student_submissions` diaktifkan untuk publikasi `supabase_realtime`.
5. **Pengaturan Autentikasi Guru**:
   - Buka **Authentication → Providers → Email**.
   - Sesuaikan opsi **Confirm email** (nonaktifkan jika guru ingin langsung login setelah daftar tanpa verifikasi email, atau siapkan SMTP custom untuk production).

---

## 2. Konfigurasi Environment Variables di Vercel

1. Hubungkan repository GitHub/GitLab Anda ke [Vercel Dashboard](https://vercel.com/new).
2. Pada bagian **Environment Variables**, tambahkan variabel berikut untuk *Production* dan *Preview*:

| Nama Variabel | Nilai |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL project Supabase Anda (mis. `https://xxxx.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon/public key project Supabase Anda |

3. Klik **Deploy**. Vercel akan otomatis menjalankan `npm run build` dengan Next.js Turbopack.

---

## 3. Pengaturan Domain Kustom & CORS / Redirect URLs Supabase

Jika menggunakan domain kustom (misalnya `https://playmu.sekolah.sch.id`):

1. Tambahkan domain kustom di **Vercel → Project Settings → Domains** dan arahkan DNS (`CNAME` / `A` record) sesuai instruksi Vercel.
2. Buka **Supabase Dashboard → Authentication → URL Configuration**:
   - **Site URL**: isi dengan `https://playmu.sekolah.sch.id`
   - **Redirect URLs**: tambahkan `https://playmu.sekolah.sch.id/**` dan `http://localhost:3000/**` (untuk pengembangan lokal).

---

## 4. Checklist Verifikasi Paska Peluncuran (*Post-Launch Smoke Test*)

Setelah deployment selesai, lakukan pengecekan cepat berikut pada URL production:

- [ ] **Halaman Beranda (`/`)**: Memuat cepat dengan metadata judul `"PlayMU - The Islamic Learning Adventure"` dan favicon lentera tampil.
- [ ] **Onboarding Siswa (`/join`)**: Siswa dapat mengisi nama, memilih jenjang kelas & portal, lalu langsung masuk ke `/adventure`.
- [ ] **Dashboard Murid (`/adventure`)**: Hanya menampilkan materi & tantangan sesuai kelas dan portal yang dipilih, tombol **Materi**, **Quiz Diikuti**, dan **Masukkan Kode Kelas** berfungsi normal.
- [ ] **Portal Guru (`/teacher/login` & `/teacher/dashboard`)**: Guru dapat mendaftar/login, membuat kelas baru, menyalin 6 digit kode akses, dan mengakses **CMS Materi/Kuis** (`/teacher/cms`).
- [ ] **Live Classroom Radar & Ekspor CSV (`/teacher/class/[id]` & `/reports`)**: Kartu siswa muncul real-time saat menautkan kode kelas dan tombol **Unduh Laporan Nilai (CSV/Excel)** mengunduh file UTF-8 BOM yang rapi di Excel/Google Sheets.
