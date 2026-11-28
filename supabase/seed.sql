-- ==============================================================================
-- PLAYMU: THE ISLAMIC LEARNING ADVENTURE
-- Seed Data: Kurikulum PAI & Kemuhammadiyahan (Kelas VII, VIII, IX)
-- ==============================================================================

-- 1. BERSIHKAN DATA SEED LAMA JIKA ADA (Hanya untuk modul dan tantangan bawaan)
DELETE FROM public.challenges;
DELETE FROM public.learning_modules;

-- ==============================================================================
-- 2. MODUL PEMBELAJARAN (GERBANG 1: AL-ISLAM)
-- ==============================================================================

-- KELAS VII: AL-ISLAM
INSERT INTO public.learning_modules (id, gate, grade_level, title, description, order_index, content_body, media_url)
VALUES
(
    '11111111-1111-1111-1111-111111111101',
    'al_islam',
    'VII',
    'Thaharah: Mensucikan Diri, Mencerahkan Hati',
    'Memahami konsep thaharah (bersuci dari hadas dan najis), tata cara wudhu, tayamum, dan mandi wajib sesuai sunnah Rasulullah SAW.',
    1,
    '# Thaharah: Pondasi Pokok Ibadah Seorang Muslim

Thaharah secara bahasa berarti **bersuci** atau bersih dari kotoran. Dalam istilah syariat Islam, thaharah adalah perbuatan bersuci dari hadas dan najis agar sah melakukan ibadah seperti shalat dan membaca Al-Qur''an.

### 1. Pembagian Najis
1. **Najis Mukhaffafah (Ringan):** Contohnya air seni bayi laki-laki berusia di bawah dua tahun yang hanya meminum ASI. Cara menyucikannya cukup dipercikkan air bersih.
2. **Najis Mutawassithah (Sedang):** Contohnya darah, nanah, kotoran hewan, dan bangkai. Cara menyucikannya dicuci dengan air mengalir hingga hilang bau, rasa, dan warnanya.
3. **Najis Mughalladhah (Berat):** Najis yang berasal dari anjing atau babi. Cara menyucikannya dibasuh sebanyak 7 kali, salah satunya dicampur dengan tanah bersih.

> *"Kebersihan itu adalah sebagian dari iman."* (HR. Muslim)

### 2. Adab Wudhu dan Tayamum
Wudhu adalah syarat sah shalat. Bila tidak menemukan air atau dalam kondisi sakit parah yang tidak boleh terkena air, seorang muslim diperbolehkan melakukan **tayamum** menggunakan debu yang suci.',
    '/images/modules/thaharah.png'
),
(
    '11111111-1111-1111-1111-111111111102',
    'al_islam',
    'VII',
    'Shalat Wajib & Berjamaah: Tiang Penegak Kehidupan',
    'Kedudukan shalat lima waktu, keutamaan shalat berjamaah 27 derajat, dan pembentukan karakter disiplin.',
    2,
    '# Shalat: Tiang Agama dan Kompas Kehidupan

Rasulullah SAW mengibaratkan shalat sebagai tiang dari sebuah bangunan. Jika tiangnya runtuh, maka runtuhlah seluruh bangunannya.

### Keutamaan Shalat Berjamaah
Shalat berjamaah memiliki pahala **27 derajat lebih tinggi** dibandingkan shalat sendirian (munfarid). Selain bernilai pahala berlipat, shalat berjamaah melatih:
* **Kedisiplinan:** Mengikuti komando imam secara tepat tanpa mendahului.
* **Persaudaraan (Ukhuwah):** Merapatkan shaf melambangkan kesetaraan di hadapan Allah SWT, tanpa membeda-bedakan status sosial atau kekayaan.
* **Ketenangan Jiwa:** Momen dialog langsung antara hamba dengan Sang Pencipta semesta.',
    '/images/modules/shalat.png'
),
(
    '11111111-1111-1111-1111-111111111103',
    'al_islam',
    'VII',
    'Asmaul Husna: Mengagumi Nama-Nama Indah Allah SWT',
    'Mengenal 99 Asmaul Husna, meneladani sifat Ar-Rahman, Al-Alim, Al-Khabir, dan As-Sami dalam kehidupan sehari-hari.',
    3,
    '# Asmaul Husna: Jalan Mengenal Sang Pencipta

Allah SWT memiliki 99 nama yang indah (Asmaul Husna). Mengenal Asmaul Husna bukan sekadar menghafal lafalnya, melainkan meneladani maknanya dalam akhlak keseharian.

### Teladan Karakter dari Asmaul Husna:
1. **Al-Alim (Maha Mengetahui):** Mendorong kita untuk giat menuntut ilmu dan selalu jujur karena Allah mengetahui segalanya.
2. **Al-Khabir (Maha Teliti):** Mengajarkan kita untuk teliti, rapi, dan berhati-hati dalam berbuat.
3. **As-Sami (Maha Mendengar):** Mengingatkan kita untuk selalu menjaga lisan dari perkataan buruk atau dusta.',
    '/images/modules/asmaul-husna.png'
);

-- KELAS VIII: AL-ISLAM
INSERT INTO public.learning_modules (id, gate, grade_level, title, description, order_index, content_body, media_url)
VALUES
(
    '11111111-1111-1111-1111-111111111104',
    'al_islam',
    'VIII',
    'Shalat Sunnah: Menyempurnakan Kebaikan Jiwa',
    'Mempelajari ragam shalat sunnah rawatib, dhuha, tahajjud, dan witir sebagai penambah timbangan amal.',
    1,
    '# Shalat Sunnah: Penyempurna Ibadah Wajib

Shalat sunnah berfungsi menambal kekurangan-kekurangan yang mungkin terjadi saat kita melaksanakan shalat wajib.

### Jenis Shalat Sunnah Utama:
1. **Shalat Sunnah Rawatib:** Shalat yang mengiringi shalat fardhu (Qabliyah sebelum shalat fardhu, dan Ba''diyah setelahnya).
2. **Shalat Dhuha:** Shalat sunnah di pagi hari sebagai ungkapan syukur atas rezeki dan kesehatan seluruh persendian tubuh.
3. **Shalat Tahajjud (Qiyamul Lail):** Shalat malam yang dikerjakan setelah tidur, menjadi sarana mustajab untuk berdoa dan menenangkan pikiran.',
    '/images/modules/shalat-sunnah.png'
),
(
    '11111111-1111-1111-1111-111111111105',
    'al_islam',
    'VIII',
    'Zakat, Infaq, & Shadaqah: Pilar Keadilan Sosial',
    'Pengertian zakat fitrah dan zakat mal, perhitungan nisab, serta dampak positif sedekah bagi pengentasan kemiskinan.',
    2,
    '# Zakat dan Sedekah: Mensucikan Harta, Membahagiakan Sesama

Islam mengajarkan bahwa dalam harta yang kita miliki terdapat hak bagi fakir miskin dan mereka yang membutuhkan.

### Perbedaan Zakat, Infaq, dan Sedekah:
* **Zakat:** Hukumnya wajib bila telah memenuhi nisab dan haul (zakat mal) atau dikeluarkan di bulan Ramadhan (zakat fitrah).
* **Infaq:** Mengeluarkan sebagian harta untuk kepentingan umum atau dakwah tanpa terikat nisab.
* **Shadaqah (Sedekah):** Memiliki cakupan sangat luas, tidak hanya berupa materi, tetapi juga senyuman yang tulus, bantuan tenaga, dan kata-kata yang baik.',
    '/images/modules/zakat.png'
),
(
    '11111111-1111-1111-1111-111111111106',
    'al_islam',
    'VIII',
    'Sejarah Daulah Abbasiyah: Cahaya Keemasan Peradaban',
    'Menelusuri sejarah Baitul Hikmah di Baghdad dan ilmuwan besar Islam (Ibnu Sina, Al-Khawarizmi, Al-Biruni).',
    3,
    '# Era Keemasan Ilmu Pengetahuan Islam

Pada masa Dinasti Abbasiyah di Baghdad, peradaban Islam mencapai puncak kegemilangan (*The Islamic Golden Age*).

### Perpustakaan & Pusat Riset "Baitul Hikmah":
Didirikan oleh Khalifah Harun Ar-Rasyid dan dikembangkan oleh Khalifah Al-Ma''mun, Baitul Hikmah menjadi pusat penerjemahan dan penelitian terbesar di dunia.

### Tokoh Ilmuwan Muslim Bersejarah:
* **Al-Khawarizmi:** Bapak Aljabar dan penemu angka nol yang menjadi dasar ilmu komputer modern.
* **Ibnu Sina (Avicenna):** Bapak Kedokteran Modern melalui karya agungnya *Al-Qanun fi at-Tibb*.
* **Al-Kindi:** Filosof dan ilmuwan ensiklopedis muslim pertama.',
    '/images/modules/abbasiyah.png'
);

-- KELAS IX: AL-ISLAM
INSERT INTO public.learning_modules (id, gate, grade_level, title, description, order_index, content_body, media_url)
VALUES
(
    '11111111-1111-1111-1111-111111111107',
    'al_islam',
    'IX',
    'Iman kepada Qada & Qadar: Menjaga Prasangka Baik',
    'Memahami takdir mubram dan takdir muallaq, konsep ikhtiar, doa, tawakkal, dan ketegaran mental menghadapi ujian.',
    1,
    '# Menyelami Takdir Allah: Antara Ikhtiar dan Tawakkal

Rukun iman keenam mengajarkan kita untuk meyakini bahwa segala ketetapan di alam semesta berada dalam kekuasaan Allah SWT.

### Dua Jenis Takdir:
1. **Takdir Mubram:** Ketetapan Allah yang mutlak terjadi dan tidak dapat diubah oleh usaha manusia (contoh: jenis kelamin saat lahir, hari kematian, dan terjadinya kiamat).
2. **Takdir Muallaq:** Ketetapan Allah yang dikaitkan dengan ikhtiar, doa, dan kesungguhan manusia (contoh: kepandaian yang diraih dengan belajar gigih, kesehatan yang dijaga dengan pola hidup baik).',
    '/images/modules/qada-qadar.png'
),
(
    '11111111-1111-1111-1111-111111111108',
    'al_islam',
    'IX',
    'Etika Pergaulan Remaja Islami di Era Digital',
    'Panduan adab berinteraksi dengan lawan jenis, adab bermedia sosial, menjaga rahasia (amanah), dan menghindari cyberbullying.',
    2,
    '# Menjadi Remaja Berakhlak Karimah di Dunia Digital

Dunia digital memberikan kemudahan berkomunikasi, tetapi juga membawa tantangan etika dan moral.

### Nilai Adab Bermedia Sosial:
* **Tabayyun (Verifikasi Info):** Selalu mengecek kebenaran berita sebelum membagikannya.
* **Menghindari Ghībah dan Fitnah:** Menolak komentar jahat, ujaran kebencian, atau membicarakan aib orang lain di media daring.
* **Ghadhdhul Bashar (Menjaga Pandangan):** Menghindari konten visual yang melanggar norma kesopanan dan agama.',
    '/images/modules/akhlak-remaja.png'
);

-- ==============================================================================
-- 3. MODUL PEMBELAJARAN (GERBANG 2: KEMUHAMMADIYAHAN)
-- ==============================================================================

-- KELAS VII: KEMUHAMMADIYAHAN
INSERT INTO public.learning_modules (id, gate, grade_level, title, description, order_index, content_body, media_url)
VALUES
(
    '22222222-2222-2222-2222-222222222201',
    'kemuhammadiyahan',
    'VII',
    'Biografi K.H. Ahmad Dahlan: Sang Surya Pencerah',
    'Meneladani masa kecil Muhammad Darwis, perjalanan menuntut ilmu di Makkah, kepedulian sosial terhadap kaum dhuafa, dan fondasi awal persyarikatan.',
    1,
    '# K.H. Ahmad Dahlan: Tokoh Pembaharu Islam Indonesia

K.H. Ahmad Dahlan lahir di Kauman, Yogyakarta pada tahun 1868 dengan nama kecil **Muhammad Darwis**.

### Nilai Teladan K.H. Ahmad Dahlan:
1. **Ikhlas dan Gemar Beramal:** Beliau pernah melelang seluruh perabotan rumahnya untuk membayar gaji guru-guru sekolah demi kelangsungan pendidikan anak-anak bangsa.
2. **Berpikir Maju dan Visioner:** Mempelopori sekolah Islam modern yang memadukan ilmu agama dengan ilmu umum.
3. **Pesan Monumental:**
   > *"Hidup-hidupilah Muhammadiyah, dan jangan mencari penghidupan di Muhammadiyah."*',
    '/images/modules/ahmad-dahlan.png'
),
(
    '22222222-2222-2222-2222-222222222202',
    'kemuhammadiyahan',
    'VII',
    'Sejarah Pendirian & Makna Lambang Matahari',
    'Kelahiran Muhammadiyah 8 Dzulhijjah 1330 H (18 November 1912), inspirasi Surat Ali Imran ayat 104, dan filosofi lambang matahari bersinar 12.',
    2,
    '# Kelahiran Sang Surya di Bumi Nusantara

Muhammadiyah didirikan pada tanggal **8 Dzulhijjah 1330 H**, bertepatan dengan tanggal **18 November 1912 M** di Kauman, Yogyakarta.

### Inspirasi Teologis: Surat Ali Imran Ayat 104
*"Dan hendaklah ada di antara kamu segolongan umat yang menyeru kepada kebajikan, menyuruh kepada yang ma''ruf dan mencegah dari yang munkar; merekalah orang-orang yang beruntung."*

### Filosofi Lambang Matahari Muhammadiyah:
* **Matahari Bersinar 12:** Melambangkan tekad kaum Hawariyyun (12 sahabat setia Nabi Isa AS) untuk memperjuangkan kebenaran Islam.
* **Warna Putih pada Tulisan Arab:** Melambangkan kesucian niat dan keikhlasan beramal.
* **Warna Hijau Latar Belakang:** Melambangkan kedamaian, kesejahteraan, dan harapan Islam rahmatan lil ''alamin.',
    '/images/modules/lambang-muhammadiyah.png'
);

-- KELAS VIII: KEMUHAMMADIYAHAN
INSERT INTO public.learning_modules (id, gate, grade_level, title, description, order_index, content_body, media_url)
VALUES
(
    '22222222-2222-2222-2222-222222222203',
    'kemuhammadiyahan',
    'VIII',
    'Matan Keyakinan & Cita-Cita Hidup Muhammadiyah (MKCH)',
    'Memahami pedoman ideologis Muhammadiyah dalam bidang akidah, ibadah, akhlak, dan peran kebangsaan.',
    1,
    '# MKCH: Peta Jalan Gerakan Muhammadiyah

Matan Keyakinan dan Cita-Cita Hidup Muhammadiyah (MKCH) dirumuskan dalam Sidang Tanwir tahun 1969 di Ponorogo sebagai pedoman ideologis warga persyarikatan.

### Inti Pokok Pikiran MKCH:
1. **Aspek Akidah:** Muhammadiyah bekerja untuk menegakkan akidah Islam yang murni, berlandaskan Al-Qur''an dan As-Sunnah, bersih dari syirik, bid''ah, dan khurafat.
2. **Aspek Ibadah:** Melaksanakan ibadah sesuai dengan tuntunan Rasulullah SAW tanpa menambah-nambahi (*ittiba'' rasul*).
3. **Aspek Kehidupan Bermasyarakat:** Menjadikan Indonesia sebagai *Baldatun Thayyibatun wa Rabbun Ghafur* melalui amal nyata di bidang pendidikan, kesehatan, dan kemanusiaan.',
    '/images/modules/mkch.png'
),
(
    '22222222-2222-2222-2222-222222222204',
    'kemuhammadiyahan',
    'VIII',
    'Organisasi Otonom: IPM & Tapak Suci Putera Muhammadiyah',
    'Kaderisasi generasi muda melalui Ikatan Pelajar Muhammadiyah (IPM) dan seni bela diri Tapak Suci (Dengan Iman dan Akhlak Saya Menjadi Kuat).',
    2,
    '# Menempa Diri di Wadah Ortom Muhammadiyah

Organisasi Otonom (Ortom) adalah wadah kaderisasi persyarikatan sesuai minat, bakat, dan jenjang usia.

### 1. Ikatan Pelajar Muhammadiyah (IPM):
* Berdiri tanggal 18 Juli 1961.
* Semboyan: *"Nuun Wal Qolami Wamaa Yasthuruun"* (Demi pena dan apa yang mereka tuliskan).
* Fokus: Gerakan literasi, keilmuan, kepemimpinan pelajar, dan akhlak mulia.

### 2. Tapak Suci Putera Muhammadiyah:
* Berdiri tanggal 31 Juli 1963 di Kauman Yogyakarta.
* Semboyan: *"Dengan Iman dan Akhlak Saya Menjadi Kuat, Tanpa Iman dan Akhlak Saya Menjadi Lemah."*
* Fokus: Olahraga bela diri pencak silat berlandaskan tauhid dan akhlak pendekar sejati.',
    '/images/modules/ortom.png'
);

-- KELAS IX: KEMUHAMMADIYAHAN
INSERT INTO public.learning_modules (id, gate, grade_level, title, description, order_index, content_body, media_url)
VALUES
(
    '22222222-2222-2222-2222-222222222205',
    'kemuhammadiyahan',
    'IX',
    'Kepanduan Hizbul Wathan (HW): Pandu Pembela Tanah Air',
    'Sejarah lahirnya HW tahun 1918, teladan Jenderal Soedirman sebagai kader pandu HW, dan kode kehormatan janji pandu.',
    1,
    '# Pandu Hizbul Wathan: Disiplin, Mandiri, dan Patriotik

Gerakan Kepanduan Hizbul Wathan (HW) didirikan oleh K.H. Ahmad Dahlan pada tahun 1918 M (1336 H) di Yogyakarta.

### Teladan Jenderal Besar Soedirman:
Panglima Besar TNI Jenderal Soedirman adalah kader sejati dan pandu Hizbul Wathan. Jiwa kepemimpinan, disiplin tinggi, kemandirian, dan keteguhan iman beliau ditempa melalui latihan-latihan kepanduan HW sejak belia.

### Karakter Pandu Hizbul Wathan:
* Siap menolong siapa saja tanpa pamrih.
* Cinta tanah air, disiplin, hemat, dan bersahaja.
* Memegang teguh Janji dan Undang-Undang Pandu Hizbul Wathan.',
    '/images/modules/hizbul-wathan.png'
),
(
    '22222222-2222-2222-2222-222222222206',
    'kemuhammadiyahan',
    'IX',
    'Amal Usaha Muhammadiyah (AUM): Solusi Nyata Bangsa',
    'Mengenal ribuan sekolah, universitas, rumah sakit PKU Muhammadiyah, panti asuhan, dan lembaga filantropi Lazismu.',
    2,
    '# Amal Nyata untuk Seluruh Umat

Muhammadiyah dikenal sebagai gerakan Islam modern terbesar di dunia dalam kepemilikan aset sosial kemasyarakatan.

### Pilar Amal Usaha Muhammadiyah (AUM):
1. **Pendidikan:** Ribuan TK/PAUD, SD, SMP, SMA/SMK, hingga ratusan perguruan tinggi (Universitas Muhammadiyah).
2. **Kesehatan:** Rumah Sakit PKU (Pembina Kesejahteraan Umat) Muhammadiyah yang melayani kesehatan masyarakat tanpa membedakan suku atau agama.
3. **Sosial & Kemanusiaan:** Panti asuhan anak yatim, penanggulangan bencana lewat MDMC (*Muhammadiyah Disaster Management Center*), dan Lazismu.',
    '/images/modules/aum.png'
);


-- ==============================================================================
-- 4. BANK SOAL & TANTANGAN (CHALLENGES)
-- ==============================================================================

-- SOAL MODUL 1 (Thaharah - Kelas VII)
INSERT INTO public.challenges (module_id, challenge_type, game_mode, question, options, hint_text, points_reward, xp_reward, appreciation_message)
VALUES
(
    '11111111-1111-1111-1111-111111111101',
    'quiz',
    'siapa_cepat',
    'Seorang bayi laki-laki berumur 8 bulan yang hanya meminum ASI buang air kecil di pangkuan ibunya. Air seni tersebut termasuk ke dalam kategori najis...',
    '[
        {"id": "a", "text": "Mughalladhah (Berat)", "is_correct": false, "explanation": "Najis mughalladhah berasal dari anjing atau babi."},
        {"id": "b", "text": "Mukhaffafah (Ringan)", "is_correct": true, "explanation": "Air seni bayi laki-laki < 2 tahun yang hanya minum ASI adalah najis ringan yang cukup dipercikkan air."},
        {"id": "c", "text": "Mutawassithah (Sedang)", "is_correct": false, "explanation": "Najis mutawassithah mencakup darah, kotoran, dan bangkai."},
        {"id": "d", "text": "Hadas Besar", "is_correct": false, "explanation": "Hadas besar disucikan dengan mandi wajib, bukan najis benda."}
    ]'::jsonb,
    'Ingat tingkatan najis yang paling ringan cara membersihkannya cukup dipercikkan air!',
    10,
    20,
    'Luar biasa! Pemahamanmu tentang kesucian adalah awal dari ibadah yang mabrur.'
),
(
    '11111111-1111-1111-1111-111111111101',
    'quiz',
    'siapa_tepat',
    'Bila seorang musafir sedang berada di gurun pasir dan sama sekali tidak menemukan air untuk berwudhu, maka sarana pengganti yang disyariatkan adalah...',
    '[
        {"id": "a", "text": "Menunggu sampai menemukan air walau waktu shalat habis", "is_correct": false, "explanation": "Shalat tidak boleh ditunda melewati batas waktunya."},
        {"id": "b", "text": "Tayamum menggunakan debu atau tanah yang suci", "is_correct": true, "explanation": "Tayamum adalah rukhsah (keringanan) dari Allah SWT ketika ketiadaan air."},
        {"id": "c", "text": "Mencuci muka dengan tisu kering saja", "is_correct": false, "explanation": "Tisu kering bukan sarana bersuci pengganti wudhu."},
        {"id": "d", "text": "Shalat tanpa berwudhu dan tanpa tayamum", "is_correct": false, "explanation": "Harus bertayamum terlebih dahulu jika mampu."}
    ]'::jsonb,
    'Allah memberikan keringanan bersuci menggunakan debu yang suci jika tidak ada air.',
    15,
    25,
    'Alhamdulillah! Ketelitianmu dalam ilmu fiqih thaharah sangat membanggakan!'
),
(
    '11111111-1111-1111-1111-111111111101',
    'mystery_chest',
    'siapa_cepat',
    'Peti Misteri Terbuka! Berapakah jumlah basuhan air yang disyariatkan saat membersihkan bejana yang dijilat oleh anjing?',
    '[
        {"id": "a", "text": "3 kali basuhan air", "is_correct": false, "explanation": "Kurang tepat."},
        {"id": "b", "text": "5 kali basuhan air", "is_correct": false, "explanation": "Kurang tepat."},
        {"id": "c", "text": "7 kali basuhan, salah satunya dicampur tanah suci", "is_correct": true, "explanation": "Sesuai hadis Rasulullah SAW riwayat Muslim: dicuci tujuh kali dan salah satunya dengan tanah."},
        {"id": "d", "text": "Cukup dilap kain basah", "is_correct": false, "explanation": "Tidak mencukupi syarat pensucian."}
    ]'::jsonb,
    'Angka ganjil istimewa yang lebih dari lima dan melibatkan unsur tanah suci.',
    20,
    35,
    'Subhanallah! Kamu berhasil membuka rahasia Peti Misteri Thaharah dengan cemerlang!'
);

-- CASE CARD KELAS VII (Refleksi Akhlak & Empati)
INSERT INTO public.challenges (module_id, challenge_type, game_mode, question, options, hint_text, points_reward, xp_reward, appreciation_message)
VALUES
(
    '11111111-1111-1111-1111-111111111102',
    'case_card',
    'siapa_tepat',
    '[Kasus Moral] Saat adzan shalat Zhuhur berkumandang di sekolah, temanmu mengajakmu untuk tetap bermain game online karena permainannya sedang seru. Bagaimana sikap terbaikmu sebagai seorang pelajar muslim yang bijak?',
    '[
        {"id": "a", "text": "Melanjutkan game sebentar saja sampai selesai baru shalat sendirian", "is_correct": false, "explanation": "Menunda panggilan shalat demi game berisiko melalaikan waktu shalat berjamaah."},
        {"id": "b", "text": "Mengajak teman menghentikan permainan dengan sopan, lalu bersama-sama mengambil wudhu ke musholla", "is_correct": true, "explanation": "Sikap ini menunjukkan keberanian membela kebaikan dan mengajak teman dalam ketaatan (amar ma''ruf)."},
        {"id": "c", "text": "Marah dan memaki teman tersebut di depan kelas", "is_correct": false, "explanation": "Mengajak kebaikan harus dengan hikmah dan cara yang santun, bukan kemarahan."},
        {"id": "d", "text": "Diam saja dan pura-pura tidak mendengar suara adzan", "is_correct": false, "explanation": "Sikap pasif tidak mencerminkan komitmen terhadap tiang agama."}
    ]'::jsonb,
    'Pilihlah tindakan yang mengajak pada kebaikan dengan santun dan mendahulukan panggilan Allah.',
    25,
    40,
    'MasyaAllah! Pilihan bijakmu mencerminkan karakter pelajar muslim sejati yang teguh pada prinsip!'
);

-- SOAL MODUL KEMUHAMMADIYAHAN KELAS VII (Biografi KH Ahmad Dahlan)
INSERT INTO public.challenges (module_id, challenge_type, game_mode, question, options, hint_text, points_reward, xp_reward, appreciation_message)
VALUES
(
    '22222222-2222-2222-2222-222222222201',
    'quiz',
    'siapa_cepat',
    'Siapakah nama kecil dari K.H. Ahmad Dahlan sebelum beliau menunaikan ibadah haji dan memperdalam ilmu di Makkah?',
    '[
        {"id": "a", "text": "Muhammad Syuja''", "is_correct": false, "explanation": "K.H. Muhammad Syuja'' adalah salah satu murid setia beliau pembina PKU."},
        {"id": "b", "text": "Muhammad Darwis", "is_correct": true, "explanation": "Nama kecil K.H. Ahmad Dahlan adalah Muhammad Darwis, lahir di Kauman Yogyakarta tahun 1868."},
        {"id": "c", "text": "Muhammad Hisyam", "is_correct": false, "explanation": "H. Hisyam adalah tokoh bagian pengajaran Muhammadiyah."},
        {"id": "d", "text": "Muhammad Fakhruddin", "is_correct": false, "explanation": "K.H. Fakhruddin adalah tokoh persyarikatan penerbit majalah Suara Muhammadiyah."}
    ]'::jsonb,
    'Nama awal beliau berawalan Muhammad D... yang lahir di Kauman.',
    10,
    20,
    'Tepat sekali! Meneladani sejarah perjuangan K.H. Ahmad Dahlan akan menerangi langkah belajarmu!'
),
(
    '22222222-2222-2222-2222-222222222202',
    'quiz',
    'siapa_tepat',
    'Muhammadiyah didirikan pada tanggal 8 Dzulhijjah 1330 Hijriyah di Yogyakarta. Dalam kalender Masehi, bertepatan dengan tanggal...',
    '[
        {"id": "a", "text": "17 Agustus 1945", "is_correct": false, "explanation": "Itu adalah Hari Kemerdekaan Republik Indonesia."},
        {"id": "b", "text": "18 November 1912", "is_correct": true, "explanation": "Muhammadiyah resmi didirikan pada 18 November 1912 M di Kauman, Yogyakarta."},
        {"id": "c", "text": "28 Oktober 1928", "is_correct": false, "explanation": "Itu adalah Hari Sumpah Pemuda."},
        {"id": "d", "text": "1 Juni 1945", "is_correct": false, "explanation": "Itu adalah Hari Lahir Pancasila."}
    ]'::jsonb,
    'Bulan November di awal abad ke-20 (tahun 1912).',
    15,
    25,
    'Alhamdulillah! Tanggal bersejarah ini menjadi saksi bangkitnya dakwah Islam berkemajuan.'
),
(
    '22222222-2222-2222-2222-222222222202',
    'mystery_chest',
    'siapa_cepat',
    'Peti Misteri Terbuka! Berapakah jumlah sinar utama pada lambang matahari Muhammadiyah, dan apa makna historisnya?',
    '[
        {"id": "a", "text": "10 sinar melambangkan rukun iman dan Islam", "is_correct": false, "explanation": "Kurang tepat."},
        {"id": "b", "text": "12 sinar melambangkan tekad kaum Hawariyyun pengikut setia Nabi Isa AS", "is_correct": true, "explanation": "12 sinar matahari melambangkan semangat Hawariyyun dalam menolong agama Allah."},
        {"id": "c", "text": "8 sinar melambangkan tanggal kelahiran Muhammadiyah", "is_correct": false, "explanation": "Kurang tepat."},
        {"id": "d", "text": "9 sinar melambangkan Wali Songo", "is_correct": false, "explanation": "Kurang tepat."}
    ]'::jsonb,
    'Jumlah sinar sama dengan jumlah bulan dalam setahun (12).',
    20,
    35,
    'Bagus sekali! Lambang matahari menyinari semesta dengan ilmu dan amal shalih!'
);

-- SOAL MODUL KELAS VIII (Daulah Abbasiyah & MKCH)
INSERT INTO public.challenges (module_id, challenge_type, game_mode, question, options, hint_text, points_reward, xp_reward, appreciation_message)
VALUES
(
    '11111111-1111-1111-1111-111111111106',
    'quiz',
    'siapa_cepat',
    'Ilmuwan muslim penemu sistem Aljabar dan peletak dasar angka nol pada masa Daulah Abbasiyah adalah...',
    '[
        {"id": "a", "text": "Al-Khawarizmi", "is_correct": true, "explanation": "Muhammad bin Musa Al-Khawarizmi adalah penemu aljabar dan algoritma."},
        {"id": "b", "text": "Ibnu Sina", "is_correct": false, "explanation": "Ibnu Sina adalah ilmuwan di bidang kedokteran."},
        {"id": "c", "text": "Al-Farabi", "is_correct": false, "explanation": "Al-Farabi adalah tokoh filsafat dan musik."},
        {"id": "d", "text": "Ibnu Rusyd", "is_correct": false, "explanation": "Ibnu Rusyd terkenal dengan telaah filsafat dan fiqih."}
    ]'::jsonb,
    'Namanya menjadi asal-usul istilah "algoritma" dalam dunia komputer.',
    10,
    20,
    'Luar biasa! Kecerdasan ilmuwan muslim masa lampau adalah inspirasi bagi kita di era digital.'
),
(
    '22222222-2222-2222-2222-222222222204',
    'quiz',
    'siapa_tepat',
    'Semboyan resmi dari organisasi otonom seni bela diri Tapak Suci Putera Muhammadiyah berbunyi...',
    '[
        {"id": "a", "text": "Nuun Wal Qolami Wamaa Yasthuruun", "is_correct": false, "explanation": "Ini adalah semboyan Ikatan Pelajar Muhammadiyah (IPM)."},
        {"id": "b", "text": "Dengan Iman dan Akhlak Saya Menjadi Kuat, Tanpa Iman dan Akhlak Saya Menjadi Lemah", "is_correct": true, "explanation": "Ini adalah semboyan luhur pesilat pendekar Tapak Suci."},
        {"id": "c", "text": "Sedikit Bicara Banyak Bekerja", "is_correct": false, "explanation": "Ini semboyan etos kerja umum."},
        {"id": "d", "text": "Fastabiqul Khairat", "is_correct": false, "explanation": "Ini adalah semboyan Pemuda Muhammadiyah & Nasyiatul Aisyiyah."}
    ]'::jsonb,
    'Semboyan ini mengaitkan kekuatan sejati dengan keimanan dan akhlak terpuji.',
    15,
    25,
    'Hebat! Karakter pendekar sejati selalu meletakkan iman dan akhlak di atas kekuatan fisik.'
);

-- CASE CARD KELAS VIII (Kepedulian Sosial & Zakat)
INSERT INTO public.challenges (module_id, challenge_type, game_mode, question, options, hint_text, points_reward, xp_reward, appreciation_message)
VALUES
(
    '11111111-1111-1111-1111-111111111105',
    'case_card',
    'siapa_tepat',
    '[Kasus Moral] Setiap hari kamu disisihkan uang jajan Rp 15.000 oleh orang tua. Di dekat sekolah, ada seorang kakek renta penjual sapu lidi yang dagangannya belum laku seharian. Keputusan apa yang paling mencerminkan penerapan teladan sedekah?',
    '[
        {"id": "a", "text": "Menghabiskan seluruh uang jajan untuk membeli game lalu mengabaikan kakek tersebut", "is_correct": false, "explanation": "Kurang peka terhadap kesulitan sesama manusia."},
        {"id": "b", "text": "Menyisihkan sebagian uang jajan untuk membeli sapu atau memberi makanan kepada kakek tersebut dengan senyuman ramah", "is_correct": true, "explanation": "Tindakan ini memadukan sedekah harta, bantuan konkret, dan akhlak santun memuliakan sesama."},
        {"id": "c", "text": "Memotret kakek tersebut untuk diunggah ke media sosial demi konten viral tanpa memberi bantuan", "is_correct": false, "explanation": "Memanfaatkan penderitaan orang lain untuk popularitas bertentangan dengan keikhlasan beramal."},
        {"id": "d", "text": "Menertawakan dagangan kakek tersebut bersama teman", "is_correct": false, "explanation": "Sikap tercela yang dilarang keras dalam Islam."}
    ]'::jsonb,
    'Sedekah terbaik adalah yang diiringi dengan keikhlasan, rasa hormat, dan meringankan beban sesama.',
    25,
    40,
    'Alhamdulillah! Hatimu yang lembut dan dermawan adalah perhiasan terbaik seorang muslim.'
);

-- SOAL MODUL KELAS IX (Pandu HW & Amal Usaha Muhammadiyah)
INSERT INTO public.challenges (module_id, challenge_type, game_mode, question, options, hint_text, points_reward, xp_reward, appreciation_message)
VALUES
(
    '22222222-2222-2222-2222-222222222205',
    'quiz',
    'siapa_cepat',
    'Panglima Besar TNI pertama yang juga merupakan kader sejati dan pandu Hizbul Wathan (HW) adalah...',
    '[
        {"id": "a", "text": "Jenderal Gatot Soebroto", "is_correct": false, "explanation": "Kurang tepat."},
        {"id": "b", "text": "Jenderal Besar Soedirman", "is_correct": true, "explanation": "Jenderal Soedirman adalah kader aktif dan pemimpin pandu Hizbul Wathan di Cilacap."},
        {"id": "c", "text": "Jenderal Ahmad Yani", "is_correct": false, "explanation": "Kurang tepat."},
        {"id": "d", "text": "Jenderal A.H. Nasution", "is_correct": false, "explanation": "Kurang tepat."}
    ]'::jsonb,
    'Sosok pahlawan gerilya yang terkenal sangat religius dan tidak pernah batal wudhu.',
    10,
    20,
    'Tepat sekali! Semangat juang dan integritas Jenderal Soedirman lahir dari tempaan kepanduan HW.'
),
(
    '22222222-2222-2222-2222-222222222206',
    'quiz',
    'siapa_tepat',
    'Amal Usaha Muhammadiyah (AUM) di bidang kesehatan yang dirintis oleh K.H. Ahmad Dahlan dan K.H. Muhammad Syuja'' pada awalnya dikenal dengan nama...',
    '[
        {"id": "a", "text": "PKO (Penolong Kesengsaraan Oemoem)", "is_correct": true, "explanation": "PKO didirikan tahun 1923 untuk menolong fakir miskin yang sakit tanpa memandang latar belakangnya, kini bernama PKU."},
        {"id": "b", "text": "PMI (Palang Merah Indonesia)", "is_correct": false, "explanation": "PMI adalah organisasi palang merah nasional."},
        {"id": "c", "text": "Lazismu", "is_correct": false, "explanation": "Lazismu adalah lembaga zakat, infaq, dan shadaqah."},
        {"id": "d", "text": "MDMC", "is_correct": false, "explanation": "MDMC adalah lembaga penanggulangan bencana."}
    ]'::jsonb,
    'Singkatan dari Penolong Kesengsaraan Oemoem yang kini bertransformasi menjadi PKU.',
    15,
    25,
    'MasyaAllah! Memahami sejarah kepedulian sosial membangkitkan empati kita untuk melayani umat.'
);

-- CASE CARD KELAS IX (Integritas Digital & Tabayyun)
INSERT INTO public.challenges (module_id, challenge_type, game_mode, question, options, hint_text, points_reward, xp_reward, appreciation_message)
VALUES
(
    '11111111-1111-1111-1111-111111111108',
    'case_card',
    'siapa_tepat',
    '[Kasus Moral] Di grup WhatsApp kelasmu beredar pesan berantai yang menyebutkan seorang teman sekelasmu dituduh mencuri barang di kantin sekolah. Pesan tersebut meminta untuk disebarluaskan. Sebagai pelajar muslim yang paham prinsip Tabayyun, apa yang harus kamu lakukan?',
    '[
        {"id": "a", "text": "Langsung meneruskan pesan tersebut ke grup lain agar semua orang waspada", "is_correct": false, "explanation": "Menyebarkan kabar burung tanpa bukti adalah bentuk fitnah dan menyebarkan berita bohong (hoax)."},
        {"id": "b", "text": "Menolak menyebarkan, menasihati teman di grup agar tidak menyebar fitnah, dan mengonfirmasi kebenaran ke guru BK atau wali kelas secara bijak", "is_correct": true, "explanation": "Ini adalah pengamalan perintah Al-Qur''an Surat Al-Hujurat ayat 6 untuk melakukan tabayyun sebelum bertindak."},
        {"id": "c", "text": "Ikut menghujat teman yang dituduh di media sosial", "is_correct": false, "explanation": "Perbuatan dzalim yang merusak kehormatan sesama muslim."},
        {"id": "d", "text": "Keluar dari grup dan memusuhi semua teman sekelas", "is_correct": false, "explanation": "Bukan solusi yang bijak dan memutus silaturahmi."}
    ]'::jsonb,
    'Ingat perintah Allah dalam QS Al-Hujurat ayat 6 tentang kewajiban bertabayyun atas suatu kabar.',
    25,
    40,
    'Subhanallah! Integritasmu menerapkan nilai Tabayyun menyelamatkan persaudaraan dari fitnah!'
);
