# Product Requirements Document (PRD)
## PlayMU — The Islamic Learning Adventure
**"Two Gates. One Adventure. Endless Learning."**

---

## 1. Executive Summary & Ringkasan Produk

### 1.1 Identitas Produk
* **Nama Produk:** PlayMU
* **Nama Lengkap:** PlayMU — The Islamic Learning Adventure
* **Slogan:** *Two Gates. One Adventure. Endless Learning.*
* **Bentuk Produk:** Platform web pembelajaran interaktif berbasis gamifikasi dan petualangan edukatif.
* **Domain Pembelajaran:** Pendidikan Agama Islam (PAI) dan Kemuhammadiyahan (ISMUBA).
* **Target Pengguna Utama:**
  1. **Peserta Didik (Siswa SMP):** Kelas VII, VIII, dan IX.
  2. **Pendidik (Guru PAI/ISMUBA):** Pengelola konten, desainer kuis/tantangan, dan fasilitator evaluasi pembelajaran.

### 1.2 Latar Belakang & Visi Produk
Pembelajaran PAI dan Kemuhammadiyahan di tingkat SMP memerlukan media yang adaptif dengan gaya belajar generasi digital. Pendekatan teks konvensional seringkali minim keterlibatan interaktif. PlayMU hadir sebagai jembatan yang menggabungkan kedalaman materi keagamaan dengan dinamika permainan petualangan (*gamified adventure*), melatih pemahaman konseptual, berpikir kritis, refleksi diri, serta pengambilan keputusan etis tanpa menimbulkan tekanan kompetisi yang tidak sehat (tanpa leaderboard publik).

---

## 2. Tujuan Pengembangan & Indikator Keberhasilan (KPI)

### 2.1 Tujuan Produk
1. **Meningkatkan Keterlibatan Siswa:** Menghadirkan materi PAI dan ISMUBA dalam format petualangan eksploratif (*Two Gates*).
2. **Personalisasi & Fleksibilitas Evaluasi:** Memberikan opsi mekanisme permainan bagi guru (*Siapa Cepat* vs *Siapa Tepat*).
3. **Pemberdayaan Guru (CMS Mandiri):** Memungkinkan guru memperbarui materi, soal, kartu kasus, dan kata apresiasi tanpa campur tangan teknis tim IT.
4. **Pendekatan Apresiatif Non-Komparatif:** Meniadakan *leaderboard* umum demi menjaga motivasi intrinsik siswa; menggantinya dengan skor pribadi dan kartu motivasi/apresiasi yang dapat dikustomisasi oleh guru.

### 2.2 Indikator Keberhasilan (KPI & Success Metrics)
| Metrik / Indikator | Target Keberhasilan |
| :--- | :--- |
| **Kemudahan Akses Siswa** | Waktu *onboarding* siswa < 30 detik (hanya memasukkan nama & kode kelas tanpa registrasi rumit). |
| **Tingkat Penyelesaian Misi** | > 80% siswa menyelesaikan seluruh tantangan pada gerbang yang ditugaskan. |
| **Kemudahan Manajemen Konten Guru** | Guru dapat membuat kuis baru dan menerbitkan kode akses dalam < 5 menit. |
| **Responsivitas & Kompatibilitas** | 100% fungsional dan proporsional di smartphone (mobile), tablet, dan laptop/desktop. |
| **Keandalan Sistem** | Umpan balik kuis instan (< 1 detik) dan penyimpanan progres real-time tanpa kehilangan data. |

---

## 3. Profil Pengguna & Hak Akses (User Personas & Roles)

```mermaid
graph TD
    User([Pengguna PlayMU]) --> Student[Peserta Didik / Siswa]
    User --> Teacher[Guru PAI / ISMUBA]
    
    Student --> S_Access[Akses Ringan: Nama + Kode Kelas]
    Student --> S_Adventure[Peta Petualangan 2 Gerbang: Kelas 7, 8, 9]
    Student --> S_Game[Tantangan, Mystery Chest, Case Cards]
    Student --> S_Reward[Poin, XP, Badges, Pesan Motivasi Guru]
    
    Teacher --> T_Auth[Login Kredensial Guru]
    Teacher --> T_Class[Manajemen Kelas & Kode Akses]
    Teacher --> T_CMS[Bank Materi Multimedia, Soal & Case Card]
    Teacher --> T_Engine[Pengaturan Mode: Siapa Cepat / Siapa Tepat]
    Teacher --> T_Analytics[Laporan Hasil & Rekap Nilai Siswa]
```

### 3.1 Peserta Didik (Student)
* **Karakteristik:** Siswa SMP usia 12–15 tahun yang menyukai visual interaktif, mekanisme gamifikasi, dan alur cerita petualangan.
* **Metode Akses:** *Passwordless* / Kode Akses Kelas + Input Nama Siswa.
* **Kewenangan:**
  * Memilih jenjang kelas (VII, VIII, IX) sesuai kelasnya.
  * Memilih Gerbang Petualangan (Gerbang 1: Al-Islam, Gerbang 2: Kemuhammadiyahan).
  * Membuka dan membaca materi multimedia pembelajaran.
  * Membuka *Mystery Chest* dan menyelesaikan *Game Challenge / Case Card*.
  * Mengumpulkan poin, XP, membuka level, dan mengoleksi lencana (*badges*).
  * Melihat riwayat progres dan pesan apresiasi pribadi dari guru.

### 3.2 Guru (Teacher / Administrator)
* **Karakteristik:** Guru pengampu mata pelajaran Pendidikan Agama Islam dan Kemuhammadiyahan.
* **Metode Akses:** Autentikasi email dan password (atau SSO).
* **Kewenangan:**
  * Manajemen kelas (buat kelas, generate/reset kode akses siswa).
  * Manajemen konten bahan ajar (teks penjelasan, gambar, embed video, ilustrasi).
  * Manajemen kuis dan kartu kasus (*Case Card*).
  * Pengaturan aturan gamifikasi per kuis (*Siapa Cepat* vs *Siapa Tepat*, bobot poin, tingkat kesulitan).
  * Kustomisasi pesan motivasi & apresiasi siswa setelah menyelesaikan tantangan.
  * Pemantauan progres belajar dan ekspor rekapitulasi nilai.

---

## 4. Arsitektur Wilayah Petualangan (The Adventure Architecture)

Platform berpusat pada **Main Adventure Map** dengan filosofi *"Two Gates"*:

```
                        [ Main Adventure Map ]
                                  |
         +------------------------+------------------------+
         |                                                 |
[ Gerbang 1: Al-Islam ]                         [ Gerbang 2: Kemuhammadiyahan ]
         |                                                 |
 +-------+-------+                                 +-------+-------+
 |       |       |                                 |       |       |
Kelas   Kelas   Kelas                             Kelas   Kelas   Kelas
 VII    VIII     IX                                VII    VIII     IX
```

### 4.1 Gerbang 1 — Al-Islam
* **Fokus Materi:** Fondasi akidah, ibadah praktis, akhlak terpuji, Al-Qur'an & Hadis, serta sejarah kebudayaan Islam.
* **Visual & Nuansa:** Elemen masjid klasik, kubah, menara, ornamen bintang & bulan sabit, lentera hikmah, serta lanskap gurun pasir dan oasis yang damai.
* **Tingkatan Jenjang:**
  * **Kelas VII:** Fondasi nilai dan dasar-dasar syariat Islam.
  * **Kelas VIII:** Penerapan ibadah dan akhlak sosial.
  * **Kelas IX:** Pendalaman konsep, hikmah, dan konteks sejarah peradaban Islam.

### 4.2 Gerbang 2 — Kemuhammadiyahan
* **Fokus Materi:** Sejarah berdirinya Muhammadiyah, biografi K.H. Ahmad Dahlan dan Nyai Ahmad Dahlan, Matan Keyakinan dan Cita-Cita Hidup Muhammadiyah (MKCH), lambang dan makna persyarikatan, serta peran organisasi otonom (Ortom: IPM, HW, Tapak Suci, dll.).
* **Visual & Nuansa:** Lambang matahari bersinar, arsitektur perguruan/sekolah, lentera pencerahan, buku sejarah pergerakan, dan lanskap kota peradaban modern bernuansa Islami.
* **Tingkatan Jenjang:**
  * **Kelas VII:** Pengenalan persyarikatan, pendiri, dan lambang Muhammadiyah.
  * **Kelas VIII:** Perjuangan dakwah amar ma'ruf nahi munkar dan organisasi otonom.
  * **Kelas IX:** Kepemimpinan, pemikiran tajdid (pembaharuan), dan kontribusi Muhammadiyah bagi bangsa.

---

## 5. Mekanisme Gamifikasi & Spesifikasi Fitur

### 5.1 Game Engine: Mode Kuis
Guru dapat mengatur tipe mekanisme evaluasi pada setiap sesi kuis:

| Mode Permainan | Mekanisme Jawaban Benar | Mekanisme Jawaban Salah | Cocok Untuk |
| :--- | :--- | :--- | :--- |
| **Siapa Cepat** | Mendapat poin + bonus waktu, lanjut ke soal berikutnya. | Pengguna tetap dapat melanjutkan ke soal berikutnya, namun poin soal tersebut hangus/berkurang. | Latihan kilat (*speed drill*), apersepsi awal, evaluasi formatif cepat. |
| **Siapa Tepat** | Mendapat poin penuh, gembok tantangan terbuka, lanjut ke soal berikutnya. | **Siswa terkunci di posisi tersebut** dan tidak bisa lanjut hingga menemukan jawaban yang benar (*mastery learning*). Sistem dapat memberikan petunjuk (*hint*). | Pendalaman materi, remedial, kuis pemahaman konsep esensial. |

### 5.2 Mystery Chest & Case Cards
* **Mystery Chest (Peti Misteri):**
  * Terletak di titik-titik tertentu pada peta petualangan.
  * Memberikan efek kejutan: kuis bonus, item lencana langka, fragmen cerita inspiratif, atau membuka rute rahasia.
* **Case Card (Kartu Kasus Reflektif):**
  * Berisi studi kasus dilema moral atau simulasi kehidupan sehari-hari anak SMP.
  * Menguji kemampuan analisis kritis (*Critical Thinker*) dan karakter akhlak (*Islamic Character*).

### 5.3 Sistem Reward (Poin, XP, Badges, Level)
* **Points:** Skor kuantitatif hasil penyelesaian kuis dan aktivitas.
* **XP (Experience Points):** Akumulasi total pengalaman belajar yang mendorong kenaikan level akun siswa.
* **Level:** Status perkembangan siswa (misal: *Level 1: Pencari Ilmu*, *Level 5: Musafir Bijak*, *Level 10: Duta Pencerahan*).
* **Progress Bar:** Bar indikator visual pencapaian petualangan di gerbang dan jenjang kelas aktif.
* **Unlock System:** Menyelesaikan misi A membuka misi B secara berantai.

### 5.4 Daftar Lencana (Badge System)
1. **Knowledge Explorer:** Diberikan saat siswa berhasil membuka dan membaca tuntas seluruh bahan ajar dalam satu modul.
2. **Critical Thinker:** Diberikan saat siswa menyelesaikan tantangan berbasis *Case Card* dengan analisis yang tepat.
3. **Islamic Character:** Diberikan pada capaian refleksi akhlak dan penerapan nilai kebaikan.
4. **History Adventurer:** Diberikan atas penuntasan modul sejarah Islam atau tarikh Kemuhammadiyahan.
5. **PlayMU Champion:** Penghargaan tertinggi saat seluruh misi dalam satu gerbang berhasil diselesaikan secara sempurna.

### 5.5 Prinsip "No Public Leaderboard" & Pesan Apresiasi Kustom
* **Regulasi UX:** Sistem **TIDAK MENYEDIAKAN LEADERBOARD PUBLIK** antar-siswa. Hal ini mencegah demotivasi bagi siswa yang membutuhkan waktu belajar lebih lama dan menjaga privasi hasil belajar.
* **Layar Hasil Siswa:**
  * Menampilkan skor nilai siswa secara privat.
  * Menampilkan perolehan XP dan Badge baru yang berhasil dibuka.
  * **Kotak Motivasi & Apresiasi Guru:** Pesan personalisasi yang kalimat apresiasinya dapat ditulis dan disesuaikan langsung oleh guru (misal: *"Alhamdulillah perjuangan luar biasa! Teruslah menyinari sekelilingmu seperti sang surya!"*).

---

## 6. Alur Pengguna & Peningkatan Efisiensi (Optimized User Flow)

Untuk mengatasi hambatan di lapangan (seperti siswa salah mengetik kode, koneksi internet sekolah yang tidak stabil, serta beban guru dalam mengetik soal satu per satu), alur pengguna dioptimasi menjadi lebih **ringkas, otomatis, dan tahan gangguan (resilien)**.

---

### 6.1 Alur Peserta Didik yang Dioptimasi (Optimized Student Journey)

#### 🚀 Inovasi Alur Siswa:
1. **Onboarding Tanpa Hambatan (Zero-Friction Access):**
   * Selain memasukkan 6 digit kode kelas, siswa dapat **memindai QR Code** atau mengklik **Direct Smart Link** (`playmu.id/c/KODE_KELAS`) yang otomatis mengisi kode dan memilih jenjang kelas.
   * Siswa cukup mengetik namanya (atau memilih dari daftar siswa yang telah diunggah guru).
2. **Auto-Resume & Session Persistence:**
   * Sesi disimpan di `localStorage`. Jika tab tertutup atau smartphone *restart*, siswa yang membuka kembali PlayMU langsung disambut dengan tombol *"Lanjutkan Petualangan sebagai [Nama Siswa]"* tanpa kehilangan progres.
3. **Smart Guided Path (Pemandu Misi Cerdas):**
   * Begitu masuk, sistem langsung menyorot dan membuka misi/gerbang aktif yang ditugaskan oleh guru, sehingga siswa tidak bingung mencari materi di antara jenjang lain.
4. **Adaptive Anti-Stuck System (Khusus Mode "Siapa Tepat"):**
   * Pada mode *Siapa Tepat*, siswa tidak boleh terjebak selamanya (*frustration loop*). Sistem memberikan bantuan bertahap:
     * *Salah Percobaan 1:* Pesan penyemangat ramah (*"Belum tepat, coba renungkan kembali!"*).
     * *Salah Percobaan 2:* Karakter Maskot memunculkan **Petunjuk Hikmah (*Hint*)** dan tombol cepat *"Baca Rangkuman Materi"* berupa modal popup ringkas.
     * *Salah Percobaan 3+:* Fitur bantuan *Eliminasi* (menghapus 1 opsi yang salah) untuk membantu pemahaman konsep.
5. **Offline-Resilient & Optimistic UI:**
   * Kuis dan materi di-*cache* di browser. Setiap jawaban siswa tersimpan lokal instan (tanpa menunggu loading server) dan disinkronkan ke Supabase di latar belakang (*background sync*).

```mermaid
sequenceDiagram
    autonumber
    actor Siswa
    participant Browser as Client (Web PlayMU)
    participant Local as Local Storage & Cache
    participant Backend as Supabase Backend
    
    Note over Siswa, Browser: 1. Akses Cepat & Sederhana
    alt Via Direct Link / Scan QR Code
        Siswa->>Browser: Scan QR / Buka Link Kelas
        Browser->>Local: Auto-fill Kode Kelas & Auto-detect Jenjang
    else Via Halaman Utama
        Siswa->>Browser: Input Nama & Kode Akses Kelas (6 Digit)
    end
    
    Browser->>Backend: Validasi Kode & Sesi Siswa
    Backend-->>Browser: Data Kelas, Jenjang, & Misi Aktif
    Browser->>Local: Simpan Token Sesi (Auto-Resume Ready)
    
    Note over Siswa, Browser: 2. Eksplorasi Petualangan & Materi
    Browser->>Siswa: Tampilkan Peta Petualangan (Smart Highlight Misi Aktif)
    Siswa->>Browser: Buka Modul Pembelajaran Multimedia (Teks/Gambar/Audio/Video)
    
    Note over Siswa, Browser: 3. Game Challenge & Mekanisme Adaptif
    Siswa->>Browser: Buka Tantangan Kuis / Mystery Chest
    alt Mode "Siapa Cepat" (Speed Challenge)
        Siswa->>Browser: Jawab Soal -> Lanjut seketika ke soal berikutnya
    else Mode "Siapa Tepat" (Mastery Learning)
        loop Sampai Jawaban Benar
            Siswa->>Browser: Submit Jawaban
            alt Jawaban Salah
                Browser->>Siswa: Percobaan 1: Feedback ramah
                Browser->>Siswa: Percobaan 2+: Maskot beri Hint & Popup Rangkuman
            else Jawaban Benar
                Browser->>Siswa: Kunci terbuka! Lanjut ke soal berikutnya
            end
        end
    end
    
    Note over Browser, Backend: 4. Optimistic Sync & Hasil Belajar
    Browser->>Local: Simpan Jawaban & Nilai Instan
    Browser--)Backend: Background Sync Progres, XP, dan Nilai Siswa
    Browser->>Siswa: Layar Pencapaian Pribadi (Skor, Badge Baru & Pesan Apresiasi Kustom Guru)
```

---

### 6.2 Alur Guru yang Dioptimasi (Optimized Teacher Workflow)

#### 🚀 Inovasi Alur Guru:
1. **Kurikulum Bawaan (Pre-built Curriculum Templates):**
   * Guru tidak perlu mengetik dari nol! PlayMU menyediakan *Template Siap Pakai* untuk materi dan soal PAI & Kemuhammadiyahan kelas VII, VIII, dan IX yang sudah disesuaikan dengan kurikulum resmi.
2. **1-Click Class Sharing:**
   * Guru membuat kelas hanya dalam 3 klik. Sistem langsung memunculkan **Kode Kelas 6-Digit**, **Tautan Langsung**, dan **QR Code siap unduh/proyeksikan** ke layar kelas.
3. **Pustaka Pesan Motivasi Otomatis (Appreciation Preset Library):**
   * Guru dapat mengetik pesan kustom atau memilih dari kumpulan preset mutiara kata Islami dan apresiasi khas KH Ahmad Dahlan yang sudah tersedia secara instan.
4. **Live Classroom Radar (Pemantauan Interaktif Realtime):**
   * Guru memiliki tampilan radar live di kelas: memantau siswa mana yang sedang mengerjakan, siswa yang sudah selesai, serta notifikasi khusus jika ada siswa yang sedang *stuck* di suatu materi/soal agar guru bisa menghampiri untuk membimbing.
5. **Ekspor Nilai Cepat (1-Click Grading Export):**
   * Rekapitulasi nilai otomatis terhitung (nilai murni, waktu pengerjaan, tingkat kesulitan) dan dapat diekspor langsung ke file format Excel/Spreadsheet siap cetak untuk rapor.

```mermaid
sequenceDiagram
    autonumber
    actor Guru
    participant Dashboard as Teacher Dashboard
    participant Backend as Supabase Backend
    
    Note over Guru, Dashboard: 1. Setup Kelas Instan
    Guru->>Dashboard: Login & Klik "Buat Kelas Baru"
    Dashboard->>Backend: Generate Kelas & Kode Unik
    Backend-->>Dashboard: Kode Akses, Smart Link & QR Code
    Guru->>Dashboard: Bagikan QR Code di Proyektor / Grup Kelas
    
    Note over Guru, Dashboard: 2. Kurasi Konten Super Cepat
    alt Gunakan Template Kurikulum Bawaan
        Guru->>Dashboard: Pilih "Template PAI/ISMUBA Kelas VII/VIII/IX"
        Dashboard->>Backend: Duplikasi Modul & Bank Soal ke Kelas
    else Buat / Kustomisasi Mandiri
        Guru->>Dashboard: Edit Soal, Pilih Mode (Siapa Cepat / Siapa Tepat)
        Guru->>Dashboard: Pilih Preset Pesan Apresiasi / Tulis Kalimat Kustom
    end
    
    Note over Guru, Dashboard: 3. Monitoring & Evaluasi Realtime
    Guru->>Dashboard: Buka "Live Classroom Radar"
    Backend--)Dashboard: Stream Realtime Progres & Siswa yang Butuh Bantuan
    Guru->>Dashboard: Evaluasi Capaian Akhir & Klik "Unduh Rekap Nilai (Excel/CSV)"
```

---

## 7. Desain Sistem & Panduan Visual (UI/UX Guidelines)

### 7.1 Filosofi Visual: "Islamic Adventure"
Menggabungkan kehangatan estetika Islami, modernitas petualangan digital, dan keramahan grafis yang disukai remaja SMP (ceria, tidak kaku, edukatif, namun tetap sopan dan bermakna).

### 7.2 Palet Warna Resmi
```
+---------------------------------------------------------------------------------+
| Sky Blue     | Light Blue   | Sage Green   | Soft Sage    | Warm Cream | Soft Gold  | Deep Navy  |
| #A9D6E5      | #D9EFF5      | #A8BDA0      | #DCE8D7      | #FFF7E8    | #E5C477    | #28445A    |
+---------------------------------------------------------------------------------+
```
* **Sky Blue (`#A9D6E5`):** Langit cerah, eksplorasi, latar peta petualangan.
* **Light Blue (`#D9EFF5`):** Kontainer kartu materi, latar belakang area kuis.
* **Sage Green (`#A8BDA0`):** Simbol kedamaian Islami, tombol aksi sekunder, lencana.
* **Soft Sage (`#DCE8D7`):** Status keberhasilan (*success state*), latar card selesai.
* **Warm Cream (`#FFF7E8`):** Background utama antarmuka untuk kenyamanan membaca mata anak.
* **Soft Gold (`#E5C477`):** Aksen koin, bintang, peti misteri, dan sorotan lencana.
* **Deep Navy (`#28445A`):** Warna teks primer, *header*, navigasi utama, kontras tinggi.

### 7.3 Elemen Desain & Ornamen
* Siluet masjid dengan kubah bulat dan menara anggun.
* Pola geometris islami (*arabesque*) transparan dan proporsional (tidak memenuhi layar).
* Ornamen bintang 8-sudut (*rub el hizb*), bulan sabit, lentera (*fanous*), dan matahari bersinar Muhammadiyah.
* Ikon petualangan: gulungan peta kuno, kompas kayu, dan peti harta karun terbuka.

### 7.4 Karakter Maskot Ilustrasi
* Karakter semi-kartun / 3D stylized berpakaian busana muslim/muslimah rapi (seragam sekolah SMP / pakaian petualang sopan).
* **Peran Karakter:**
  * Pemandu selamat datang di *Landing Page*.
  * Pembawa lentera yang memberikan *hint* saat siswa kesulitan di mode *Siapa Tepat*.
  * Narator cerita pada *Case Card*.
  * Pemberi ucapan selamat dan ekspresi ceria di layar akhir pencapaian.

---

## 8. Spesifikasi Kebutuhan Fungsional per Halaman

### 8.1 Halaman 1: Landing Page
* Logo PlayMU beranimasi halus + Slogan *"Two Gates. One Adventure. Endless Learning."*.
* Ilustrasi petualangan interaktif (dua gerbang megah dengan lentera menyala).
* Tombol CTA: *"Mulai Petualangan"* (Siswa) dan *"Akses Guru"* di pojok atas.

### 8.2 Halaman 2: Layar Masuk (Access Gate)
* **Tab Siswa:**
  * Tombol cepat *"Lanjutkan Petualangan sebagai [Nama Siswa]"* (jika sesi lokal sebelumnya terdeteksi).
  * Form input Nama Siswa dan Kode Akses Kelas (6 karakter alfanumerik) atau auto-fill melalui Direct Link/QR Code.
  * Pemindai QR Code bawaan kamera untuk akses langsung di smartphone/tablet.
* **Tab Guru:** Form input Email dan Password dengan tombol proteksi login.

### 8.3 Halaman 3: Student Dashboard & Adventure Map
* Header: Nama siswa, jenjang kelas, badge aktif, total XP, dan avatar karakter.
* Peta Interaktif Utama menampilkan:
  * Gerbang 1: Al-Islam (dengan pin lokasi materi jenjang 7, 8, 9).
  * Gerbang 2: Kemuhammadiyahan (dengan pin lokasi materi jenjang 7, 8, 9).
  * Indikator status gembok (Terkunci / Terbuka / Selesai).
  * Tombol panduan *"Lanjut ke Misi Berikutnya"* (Smart Guided Path).

### 8.4 Halaman 4: Arena Belajar & Game Challenge
* **Viewer materi:** Mendukung teks format Markdown, gambar ilustrasi definisi, audio tilawah/penjelasan, dan video embed.
* **Mode Game:**
  * Tampilan pertanyaan kuis interaktif dengan timer visual opsional.
  * Pilihan jawaban ramah sentuhan (touch-friendly button).
  * **Adaptive Hint System (Mode Siapa Tepat):** Dialog maskot pembawa lentera yang memberikan petunjuk (*hint*) dan tombol *Buka Rangkuman Singkat* jika siswa salah > 1 kali.
  * Peti Misteri yang beranimasi saat dibuka.
  * Kartu Kasus (*Case Card*) dengan dialog refleksi moral.

### 8.5 Halaman 5: Layar Pencapaian & Evaluasi (Achievement View)
* Animasi perolehan poin dan XP.
* Tampilan lencana baru yang berhasil didapatkan.
* Kotak pesan apresiasi dari guru dengan latar kartu bernuansa emas/krem.
* Tombol: *"Lanjut Petualangan"* atau *"Kembali ke Peta"*.

### 8.6 Halaman 6: Teacher Dashboard & Content Management
* **Ringkasan statistik & Live Classroom Radar:**
  * Jumlah kelas, jumlah siswa aktif secara realtime, dan indikator siswa yang membutuhkan bimbingan (*stuck alert*).
* **Modul Manajemen Kelas:**
  * Tambah kelas, generate kode acak 6 digit, QR Code kelas siap diproyeksikan ke layar kelas, dan daftar siswa.
* **Modul Bank Materi & Soal:**
  * Opsi *"Gunakan Template Kurikulum Siap Pakai"* (PAI & ISMUBA Kelas VII, VIII, IX).
  * Form pembuatan/edit soal (Pilihan Ganda, Benar/Salah, Kasus Moral).
  * Toggle pengaturan mode: `[Siapa Cepat]` / `[Siapa Tepat]`.
  * Field *Hint Petunjuk* dan kustomisasi teks pesan motivasi & apresiasi (tersedia pilihan preset).
* **Modul Rekapitulasi Nilai:**
  * Tabel data nilai siswa dengan fitur filter kelas dan ekspor 1-klik ke Excel/CSV.

---

## 9. Arsitektur Teknis & Database (Technical Architecture)

```mermaid
graph LR
    subgraph Client [Frontend - Next.js]
        WebClient[Next.js App Router + Tailwind CSS]
        AudioFX[Audio & Game State Controller]
    end

    subgraph Service [Backend Services - Supabase]
        Auth[Supabase Auth - Guru]
        Database[(PostgreSQL Database)]
        Storage[Supabase Storage - Media/Gambar/Video]
        Realtime[Supabase Realtime Channel]
    end

    WebClient -->|Data Fetching & Actions| Database
    WebClient -->|Kredensial Guru| Auth
    WebClient -->|Upload & Fetch Media| Storage
    WebClient -->|Live Monitoring Progres| Realtime
```

### 9.1 Tech Stack Terpilih
* **Frontend:** Next.js (App Router, React 19) — *SSR/SSG untuk materi, Client Components untuk interaktivitas kuis*.
* **Styling & Animasi:** Tailwind CSS + View Transitions API / Framer Motion untuk transisi peta dan reward.
* **Backend & Database:** Supabase (Managed PostgreSQL, Row Level Security).
* **Storage:** Supabase Storage (penyimpanan aset gambar materi, ikon badge, video ringkas).

### 9.2 Skema Entitas Database (Entity Relationship Outline)

```sql
-- 1. Tabel Guru / Pengguna Admin
CREATE TABLE teachers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Tabel Kelas
CREATE TABLE classes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    teacher_id UUID REFERENCES teachers(id) ON DELETE CASCADE,
    name TEXT NOT NULL, -- Contoh: "Kelas VII A SMP Muh 1"
    grade_level TEXT NOT NULL CHECK (grade_level IN ('VII', 'VIII', 'IX')),
    access_code VARCHAR(10) UNIQUE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Tabel Sesi Siswa (Lightweight Access)
CREATE TABLE student_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    class_id UUID REFERENCES classes(id) ON DELETE CASCADE,
    student_name TEXT NOT NULL,
    total_points INT DEFAULT 0,
    total_xp INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Tabel Modul & Tantangan
CREATE TABLE learning_modules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    gate TEXT NOT NULL CHECK (gate IN ('al_islam', 'kemuhammadiyahan')),
    grade_level TEXT NOT NULL CHECK (grade_level IN ('VII', 'VIII', 'IX')),
    title TEXT NOT NULL,
    description TEXT,
    order_index INT DEFAULT 1,
    content_body TEXT, -- Markdown format
    media_url TEXT
);

-- 5. Tabel Kuis & Soal
CREATE TABLE challenges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    module_id UUID REFERENCES learning_modules(id) ON DELETE CASCADE,
    challenge_type TEXT NOT NULL CHECK (challenge_type IN ('quiz', 'mystery_chest', 'case_card')),
    game_mode TEXT NOT NULL CHECK (game_mode IN ('siapa_cepat', 'siapa_tepat')),
    question TEXT NOT NULL,
    options JSONB NOT NULL, -- Array of [{id, text, is_correct, explanation}]
    hint_text TEXT, -- Petunjuk adaptif jika salah di mode Siapa Tepat
    points_reward INT DEFAULT 10,
    xp_reward INT DEFAULT 20,
    appreciation_message TEXT -- Pesan motivasi kustom guru
);

-- 6. Tabel Progres & Riwayat Hasil Siswa
CREATE TABLE student_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_session_id UUID REFERENCES student_sessions(id) ON DELETE CASCADE,
    challenge_id UUID REFERENCES challenges(id) ON DELETE CASCADE,
    is_correct BOOLEAN NOT NULL,
    attempt_count INT DEFAULT 1,
    earned_points INT DEFAULT 0,
    completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. Tabel Lencana Siswa
CREATE TABLE student_badges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_session_id UUID REFERENCES student_sessions(id) ON DELETE CASCADE,
    badge_key TEXT NOT NULL, -- 'knowledge_explorer', 'critical_thinker', etc.
    unlocked_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

---

## 10. Kebutuhan Non-Fungsional (Non-Functional Requirements)

1. **Responsivitas & Aksesibilitas Mobile:**
   * Dioptimalkan untuk orientasi *portrait* dan *landscape* smartphone.
   * Ukuran tombol minimal 48x48 px agar ramah jari sentuh siswa.
2. **Performa & Optimasi Aset:**
   * LCP (*Largest Contentful Paint*) < 2.0 detik.
   * Format gambar menggunakan WebP/AVIF untuk efisiensi kuota siswa.
3. **Keandalan & Ketahanan Jaringan:**
   * Penyimpanan state kuis di `localStorage` lokal agar jawaban siswa tidak hilang jika koneksi internet mendadak putus di tengah pengerjaan.
4. **Keamanan & Privasi Data:**
   * Penggunaan *Row Level Security* (RLS) di Supabase.
   * Siswa tidak mengekspos data pribadi sensitif (cukup nama panggilan/nama lengkap siswa sekolah).

---

## 11. Rencana Pelaksanaan & Roadmap Pengembangan (Milestones)

```
[ Phase 1: MVP & Setup ]  -->  [ Phase 2: Core Engine ]  -->  [ Phase 3: Teacher CMS ]  -->  [ Phase 4: UAT & Launch ]
  - Inisialisasi Next.js         - Adventure Map UI            - CRUD Materi & Soal            - UAT Siswa & Guru SMP
  - Setup DB Supabase            - Mode Cepat vs Tepat         - Pengaturan Game Mode          - Testing Beban & Mobile
  - Autentikasi & Kode Akses     - Mystery Chest & Badge       - Rekap Nilai & Ekspor          - Deployment Produksi
```

* **Milestone 1 (Sprint 1 - 2): MVP & Fondasi**
  * Inisialisasi proyek Next.js, Tailwind CSS dengan palet warna resmi PlayMU.
  * Desain skema database Supabase dan integrasi login guru serta kode kelas siswa.
  * Halaman Landing Page dan Peta Petualangan dasar (*Two Gates*).
* **Milestone 2 (Sprint 3 - 4): Game Engine & Sistem Gamifikasi**
  * Implementasi logika kuis mode *Siapa Cepat* dan *Siapa Tepat*.
  * Integrasi *Mystery Chest*, *Case Cards*, sistem perolehan poin, level, dan badge.
  * Tampilan akhir hasil belajar siswa dengan pesan motivasi kustom (tanpa leaderboard).
* **Milestone 3 (Sprint 5 - 6): Teacher Dashboard & CMS**
  * Antarmuka guru untuk membuat kelas, bank soal, dan mengunggah materi ajar.
  * Fitur kustomisasi kata apresiasi guru.
  * Dashboard pemantauan progres dan ekspor rekap nilai siswa.
* **Milestone 4 (Sprint 7): QA, Uji Coba Pengguna (UAT) & Peluncuran**
  * Uji coba langsung ke guru dan siswa SMP kelas VII–IX.
  * Optimasi Core Web Vitals dan audit kompatibilitas berbagai gadget.
  * Peluncuran resmi (*Production Release*).

---

## 12. Persetujuan & Riwayat Dokumen
* **Versi Dokumen:** 1.0.0
* **Status:** Disetujui untuk Masuk ke Tahap Desain & Implementasi Teknis
* **Target Rilis:** Platform Web Pembelajaran PAI & ISMUBA Interaktif PlayMU
