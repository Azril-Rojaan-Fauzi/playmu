import type { GateType, GradeLevel, ChallengeType, GameMode } from "@/types/database";

export interface TemplateChallenge {
  challenge_type: ChallengeType;
  game_mode: GameMode;
  question: string;
  options: { id: string; text: string; is_correct: boolean; explanation?: string }[];
  hint_text?: string;
  points_reward: number;
  xp_reward: number;
  appreciation_message?: string;
}

export interface TemplateModule {
  gate: GateType;
  grade_level: GradeLevel;
  title: string;
  description: string;
  order_index: number;
  content_body: string;
  media_url?: string;
  challenges: TemplateChallenge[];
}

export const CURRICULUM_TEMPLATES: TemplateModule[] = [
  // VII - AL-ISLAM
  {
    gate: "al_islam",
    grade_level: "VII",
    title: "Thaharah: Mensucikan Diri, Mencerahkan Hati",
    description: "Memahami konsep thaharah, tata cara wudhu, tayamum, dan mandi wajib sesuai sunnah Rasulullah SAW.",
    order_index: 1,
    media_url: "/images/modules/thaharah.png",
    content_body: `# Thaharah: Pondasi Pokok Ibadah Seorang Muslim

Thaharah secara bahasa berarti **bersuci** atau bersih dari kotoran. Dalam istilah syariat Islam, thaharah adalah perbuatan bersuci dari hadas dan najis agar sah melakukan ibadah seperti shalat dan membaca Al-Qur'an.

### 1. Pembagian Najis
1. **Najis Mukhaffafah (Ringan):** Contohnya air seni bayi laki-laki berusia di bawah dua tahun yang hanya meminum ASI. Cara menyucikannya cukup dipercikkan air bersih.
2. **Najis Mutawassithah (Sedang):** Contohnya darah, nanah, kotoran hewan, dan bangkai. Cara menyucikannya dicuci dengan air mengalir hingga hilang bau, rasa, dan warnanya.
3. **Najis Mughalladhah (Berat):** Najis yang berasal dari anjing atau babi. Cara menyucikannya dibasuh sebanyak 7 kali, salah satunya dicampur dengan tanah bersih.

> *"Kebersihan itu adalah sebagian dari iman."* (HR. Muslim)

### 2. Adab Wudhu dan Tayamum
Wudhu adalah syarat sah shalat. Bila tidak menemukan air atau dalam kondisi sakit parah yang tidak boleh terkena air, seorang muslim diperbolehkan melakukan **tayamum** menggunakan debu yang suci.`,
    challenges: [
      {
        challenge_type: "quiz",
        game_mode: "siapa_cepat",
        question: "Seorang bayi laki-laki berumur 8 bulan yang hanya meminum ASI buang air kecil di pangkuan ibunya. Air seni tersebut termasuk ke dalam kategori najis...",
        options: [
          { id: "a", text: "Mughalladhah (Berat)", is_correct: false, explanation: "Berasal dari anjing/babi." },
          { id: "b", text: "Mukhaffafah (Ringan)", is_correct: true, explanation: "Air seni bayi laki-laki < 2 tahun yang hanya minum ASI cukup dipercikkan air." },
          { id: "c", text: "Mutawassithah (Sedang)", is_correct: false, explanation: "Mencakup darah, nanah, dan bangkai." },
          { id: "d", text: "Hadas Besar", is_correct: false, explanation: "Disucikan dengan mandi wajib." },
        ],
        hint_text: "Ingat tingkatan najis yang paling ringan cara membersihkannya cukup dipercikkan air!",
        points_reward: 10,
        xp_reward: 20,
        appreciation_message: "Luar biasa! Pemahamanmu tentang kesucian adalah awal dari ibadah yang mabrur.",
      },
      {
        challenge_type: "quiz",
        game_mode: "siapa_tepat",
        question: "Bila seorang musafir sedang berada di gurun pasir dan sama sekali tidak menemukan air untuk berwudhu, maka sarana pengganti yang disyariatkan adalah...",
        options: [
          { id: "a", text: "Menunggu sampai menemukan air walau waktu shalat habis", is_correct: false, explanation: "Shalat tidak boleh ditunda melewati batas waktunya." },
          { id: "b", text: "Tayamum menggunakan debu atau tanah yang suci", is_correct: true, explanation: "Tayamum adalah rukhsah (keringanan) dari Allah SWT ketika ketiadaan air." },
          { id: "c", text: "Mencuci muka dengan tisu kering saja", is_correct: false, explanation: "Tisu kering bukan sarana bersuci pengganti wudhu." },
          { id: "d", text: "Shalat tanpa berwudhu dan tanpa tayamum", is_correct: false, explanation: "Harus bertayamum terlebih dahulu jika mampu." },
        ],
        hint_text: "Allah memberikan keringanan bersuci menggunakan debu yang suci jika tidak ada air.",
        points_reward: 15,
        xp_reward: 25,
        appreciation_message: "Alhamdulillah! Ketelitianmu dalam ilmu fiqih thaharah sangat membanggakan!",
      },
      {
        challenge_type: "mystery_chest",
        game_mode: "siapa_cepat",
        question: "Peti Misteri Terbuka! Berapakah jumlah basuhan air yang disyariatkan saat membersihkan bejana yang dijilat oleh anjing?",
        options: [
          { id: "a", text: "3 kali basuhan air", is_correct: false },
          { id: "b", text: "5 kali basuhan air", is_correct: false },
          { id: "c", text: "7 kali basuhan, salah satunya dicampur tanah suci", is_correct: true, explanation: "Sesuai hadis riwayat Muslim." },
          { id: "d", text: "Cukup dilap kain basah", is_correct: false },
        ],
        points_reward: 20,
        xp_reward: 35,
        appreciation_message: "Hadiah peti misteri berhasil kamu raih dengan kecerdasanmu!",
      },
    ],
  },
  {
    gate: "al_islam",
    grade_level: "VII",
    title: "Shalat Wajib & Berjamaah: Tiang Penegak Kehidupan",
    description: "Kedudukan shalat lima waktu, keutamaan shalat berjamaah 27 derajat, dan pembentukan karakter disiplin.",
    order_index: 2,
    media_url: "/images/modules/shalat.png",
    content_body: `# Shalat: Tiang Agama dan Kompas Kehidupan

Rasulullah SAW mengibaratkan shalat sebagai tiang dari sebuah bangunan. Jika tiangnya runtuh, maka runtuhlah seluruh bangunannya.

### Keutamaan Shalat Berjamaah
Shalat berjamaah memiliki pahala **27 derajat lebih tinggi** dibandingkan shalat sendirian (munfarid). Selain bernilai pahala berlipat, shalat berjamaah melatih:
* **Kedisiplinan:** Mengikuti komando imam secara tepat tanpa mendahului.
* **Persaudaraan (Ukhuwah):** Merapatkan shaf melambangkan kesetaraan di hadapan Allah SWT.
* **Ketenangan Jiwa:** Momen dialog langsung antara hamba dengan Sang Pencipta semesta.`,
    challenges: [
      {
        challenge_type: "quiz",
        game_mode: "siapa_cepat",
        question: "Berapa derajat keutamaan pahala shalat fardhu yang dikerjakan secara berjamaah dibandingkan shalat sendirian?",
        options: [
          { id: "a", text: "7 derajat", is_correct: false },
          { id: "b", text: "17 derajat", is_correct: false },
          { id: "c", text: "27 derajat", is_correct: true, explanation: "Sesuai hadis sahih Bukhari dan Muslim." },
          { id: "d", text: "37 derajat", is_correct: false },
        ],
        hint_text: "Angka kelipatan sepuluh ditambah tujuh, tepatnya dua puluh...",
        points_reward: 10,
        xp_reward: 20,
        appreciation_message: "Mantap! Shalat berjamaah adalah simbol persatuan umat Islam.",
      },
    ],
  },
  // VII - KEMUHAMMADIYAHAN
  {
    gate: "kemuhammadiyahan",
    grade_level: "VII",
    title: "Biografi K.H. Ahmad Dahlan: Sang Surya Pencerah",
    description: "Meneladani masa kecil Muhammad Darwis, kepedulian sosial, dan fondasi awal persyarikatan.",
    order_index: 1,
    media_url: "/images/modules/ahmad-dahlan.png",
    content_body: `# K.H. Ahmad Dahlan: Tokoh Pembaharu Islam Indonesia

K.H. Ahmad Dahlan lahir di Kauman, Yogyakarta pada tahun 1868 dengan nama kecil **Muhammad Darwis**.

### Nilai Teladan K.H. Ahmad Dahlan:
1. **Ikhlas dan Gemar Beramal:** Beliau pernah melelang seluruh perabotan rumahnya untuk membayar gaji guru-guru sekolah demi kelangsungan pendidikan.
2. **Berpikir Maju dan Visioner:** Mempelopori sekolah Islam modern yang memadukan ilmu agama dengan ilmu umum.
3. **Pesan Monumental:**
   > *"Hidup-hidupilah Muhammadiyah, dan jangan mencari penghidupan di Muhammadiyah."*`,
    challenges: [
      {
        challenge_type: "quiz",
        game_mode: "siapa_cepat",
        question: "Siapakah nama kecil pendiri Muhammadiyah, K.H. Ahmad Dahlan?",
        options: [
          { id: "a", text: "Muhammad Darwis", is_correct: true, explanation: "Lahir di Kauman dengan nama Muhammad Darwis." },
          { id: "b", text: "Muhammad Syuja'", is_correct: false },
          { id: "c", text: "Fachrodin", is_correct: false },
          { id: "d", text: "Ibrahim", is_correct: false },
        ],
        hint_text: "Nama depannya Muhammad, nama belakangnya berawalan huruf D.",
        points_reward: 10,
        xp_reward: 20,
        appreciation_message: "Hebat! Kamu telah meneladani jejak perjuangan Sang Pencerah.",
      },
      {
        challenge_type: "case_card",
        game_mode: "siapa_tepat",
        question: "Studi Kasus: Saat kas sekolah binaannya kekurangan dana untuk menggaji guru, apa langkah nyata yang diambil oleh KH Ahmad Dahlan?",
        options: [
          { id: "a", text: "Menutup sekolah untuk sementara waktu", is_correct: false },
          { id: "b", text: "Melelang perabotan rumah tangga pribadinya", is_correct: true, explanation: "Beliau melelang meja, kursi, dan lemari miliknya demi gaji para guru." },
          { id: "c", text: "Meminta bantuan kepada pemerintah kolonial Belanda", is_correct: false },
          { id: "d", text: "Menaikkan biaya iuran murid secara drastis", is_correct: false },
        ],
        hint_text: "Beliau mengorbankan harta benda pribadinya demi pendidikan umat.",
        points_reward: 20,
        xp_reward: 35,
        appreciation_message: "Karakter pengorbanan KH Ahmad Dahlan sungguh menginspirasi kita semua!",
      },
    ],
  },
  {
    gate: "kemuhammadiyahan",
    grade_level: "VII",
    title: "Sejarah Pendirian & Makna Lambang Matahari",
    description: "Kelahiran Muhammadiyah 18 November 1912, inspirasi Surat Ali Imran 104, dan filosofi lambang matahari bersinar 12.",
    order_index: 2,
    media_url: "/images/modules/lambang-muhammadiyah.png",
    content_body: `# Kelahiran Sang Surya di Bumi Nusantara

Muhammadiyah didirikan pada tanggal **8 Dzulhijjah 1330 H**, bertepatan dengan tanggal **18 November 1912 M** di Kauman, Yogyakarta.

### Inspirasi Teologis: Surat Ali Imran Ayat 104
*"Dan hendaklah ada di antara kamu segolongan umat yang menyeru kepada kebajikan, menyuruh kepada yang ma'ruf dan mencegah dari yang munkar; merekalah orang-orang yang beruntung."*

### Filosofi Lambang Matahari Muhammadiyah:
* **Matahari Bersinar 12:** Melambangkan tekad kaum Hawariyyun (12 sahabat setia Nabi Isa AS) untuk memperjuangkan kebenaran Islam.
* **Warna Putih pada Tulisan Arab:** Melambangkan kesucian niat dan keikhlasan beramal.
* **Warna Hijau Latar Belakang:** Melambangkan kedamaian, kesejahteraan, dan harapan Islam rahmatan lil 'alamin.`,
    challenges: [
      {
        challenge_type: "quiz",
        game_mode: "siapa_cepat",
        question: "Berapakah jumlah pancaran sinar pada lambang matahari Muhammadiyah?",
        options: [
          { id: "a", text: "8 sinar", is_correct: false },
          { id: "b", text: "10 sinar", is_correct: false },
          { id: "c", text: "12 sinar", is_correct: true, explanation: "Melambangkan tekad kaum Hawariyyun (12 sahabat setia Nabi Isa AS)." },
          { id: "d", text: "14 sinar", is_correct: false },
        ],
        hint_text: "Sama dengan jumlah bulan dalam satu tahun.",
        points_reward: 10,
        xp_reward: 20,
        appreciation_message: "Bagus sekali! Lambang matahari bersinar 12 adalah simbol pencerahan bagi semesta.",
      },
    ],
  },
  // VIII - AL-ISLAM
  {
    gate: "al_islam",
    grade_level: "VIII",
    title: "Shalat Sunnah: Menyempurnakan Kebaikan Jiwa",
    description: "Mempelajari ragam shalat sunnah rawatib, dhuha, tahajjud, dan witir sebagai penambah timbangan amal.",
    order_index: 1,
    media_url: "/images/modules/shalat-sunnah.png",
    content_body: `# Shalat Sunnah: Penyempurna Ibadah Wajib

Shalat sunnah berfungsi menambal kekurangan-kekurangan yang mungkin terjadi saat kita melaksanakan shalat wajib.

### Jenis Shalat Sunnah Utama:
1. **Shalat Sunnah Rawatib:** Shalat yang mengiringi shalat fardhu (Qabliyah sebelum shalat fardhu, dan Ba'diyah setelahnya).
2. **Shalat Dhuha:** Shalat sunnah di pagi hari sebagai ungkapan syukur atas rezeki dan kesehatan seluruh persendian tubuh.
3. **Shalat Tahajjud (Qiyamul Lail):** Shalat malam yang dikerjakan setelah tidur, menjadi sarana mustajab untuk berdoa dan menenangkan pikiran.`,
    challenges: [
      {
        challenge_type: "quiz",
        game_mode: "siapa_cepat",
        question: "Shalat sunnah yang dikerjakan sebelum shalat fardhu disebut shalat sunnah...",
        options: [
          { id: "a", text: "Ba'diyah", is_correct: false },
          { id: "b", text: "Qabliyah", is_correct: true, explanation: "Qabliyah artinya sebelum shalat fardhu." },
          { id: "c", text: "Witir", is_correct: false },
          { id: "d", text: "Istikharah", is_correct: false },
        ],
        hint_text: "Berasal dari kata 'Qabla' yang berarti sebelum.",
        points_reward: 10,
        xp_reward: 20,
        appreciation_message: "Tepat sekali! Menjaga sunnah qabliyah akan melipatgandakan pahala shalatmu.",
      },
    ],
  },
  // VIII - KEMUHAMMADIYAHAN
  {
    gate: "kemuhammadiyahan",
    grade_level: "VIII",
    title: "Organisasi Otonom: IPM & Tapak Suci",
    description: "Kaderisasi generasi muda melalui Ikatan Pelajar Muhammadiyah dan seni bela diri Tapak Suci.",
    order_index: 1,
    media_url: "/images/modules/ortom.png",
    content_body: `# Menempa Diri di Wadah Ortom Muhammadiyah

Organisasi Otonom (Ortom) adalah wadah kaderisasi persyarikatan sesuai minat, bakat, dan jenjang usia.

### 1. Ikatan Pelajar Muhammadiyah (IPM):
* Berdiri tanggal 18 Juli 1961.
* Semboyan: *"Nuun Wal Qolami Wamaa Yasthuruun"* (Demi pena dan apa yang mereka tuliskan).
* Fokus: Gerakan literasi, keilmuan, kepemimpinan pelajar, dan akhlak mulia.

### 2. Tapak Suci Putera Muhammadiyah:
* Berdiri tanggal 31 Juli 1963 di Kauman Yogyakarta.
* Semboyan: *"Dengan Iman dan Akhlak Saya Menjadi Kuat, Tanpa Iman dan Akhlak Saya Menjadi Lemah."*`,
    challenges: [
      {
        challenge_type: "quiz",
        game_mode: "siapa_cepat",
        question: "Apa semboyan luhur dari seni bela diri Tapak Suci Putera Muhammadiyah?",
        options: [
          { id: "a", text: "Patah tumbuh hilang berganti", is_correct: false },
          { id: "b", text: "Dengan Iman dan Akhlak Saya Menjadi Kuat, Tanpa Iman dan Akhlak Saya Menjadi Lemah", is_correct: true, explanation: "Semboyan resmi Tapak Suci." },
          { id: "c", text: "Nuun Wal Qolami Wamaa Yasthuruun", is_correct: false, explanation: "Ini semboyan IPM." },
          { id: "d", text: "Fastabiqul Khairat", is_correct: false },
        ],
        hint_text: "Kuncinya adalah perpaduan antara Iman dan Akhlak.",
        points_reward: 10,
        xp_reward: 20,
        appreciation_message: "Alhamdulillah! Jiwa pendekar sejati selalu mengutamakan iman dan akhlak.",
      },
    ],
  },
  // IX - AL-ISLAM
  {
    gate: "al_islam",
    grade_level: "IX",
    title: "Iman kepada Qada & Qadar: Menjaga Prasangka Baik",
    description: "Memahami takdir mubram dan takdir muallaq, konsep ikhtiar, doa, tawakkal, dan ketegaran mental.",
    order_index: 1,
    media_url: "/images/modules/qada-qadar.png",
    content_body: `# Menyelami Takdir Allah: Antara Ikhtiar dan Tawakkal

Rukun iman keenam mengajarkan kita untuk meyakini bahwa segala ketetapan di alam semesta berada dalam kekuasaan Allah SWT.

### Dua Jenis Takdir:
1. **Takdir Mubram:** Ketetapan Allah yang mutlak terjadi dan tidak dapat diubah oleh usaha manusia (contoh: kematian, jenis kelamin kelahiran).
2. **Takdir Muallaq:** Ketetapan Allah yang dikaitkan dengan ikhtiar, doa, dan kesungguhan manusia (contoh: kepandaian yang diraih dengan belajar gigih).`,
    challenges: [
      {
        challenge_type: "quiz",
        game_mode: "siapa_tepat",
        question: "Seorang siswa belajar dengan tekun dan rajin berdoa hingga akhirnya lulus ujian dengan nilai memuaskan. Hal ini merupakan contoh dari takdir...",
        options: [
          { id: "a", text: "Takdir Mubram", is_correct: false },
          { id: "b", text: "Takdir Muallaq", is_correct: true, explanation: "Takdir muallaq dipengaruhi oleh ikhtiar dan doa manusia." },
          { id: "c", text: "Takdir Mutlak", is_correct: false },
          { id: "d", text: "Nasib Kebetulan", is_correct: false },
        ],
        hint_text: "Takdir yang dapat berubah seiring dengan usaha dan doa.",
        points_reward: 15,
        xp_reward: 25,
        appreciation_message: "Masyaallah! Sikap pantang menyerah adalah kunci mengubah ikhtiar menjadi prestasi gemilang.",
      },
    ],
  },
  // IX - KEMUHAMMADIYAHAN
  {
    gate: "kemuhammadiyahan",
    grade_level: "IX",
    title: "Kepanduan Hizbul Wathan (HW): Pandu Pembela Tanah Air",
    description: "Sejarah lahirnya HW tahun 1918, teladan Jenderal Soedirman sebagai kader pandu HW.",
    order_index: 1,
    media_url: "/images/modules/hizbul-wathan.png",
    content_body: `# Pandu Hizbul Wathan: Disiplin, Mandiri, dan Patriotik

Gerakan Kepanduan Hizbul Wathan (HW) didirikan oleh K.H. Ahmad Dahlan pada tahun 1918 M (1336 H) di Yogyakarta.

### Teladan Jenderal Besar Soedirman:
Panglima Besar TNI Jenderal Soedirman adalah kader sejati dan pandu Hizbul Wathan. Jiwa kepemimpinan, disiplin tinggi, kemandirian, dan keteguhan iman beliau ditempa melalui latihan-latihan kepanduan HW sejak belia.`,
    challenges: [
      {
        challenge_type: "quiz",
        game_mode: "siapa_cepat",
        question: "Siapakah Pahlawan Nasional dan Panglima Besar TNI yang merupakan kader kepanduan Hizbul Wathan?",
        options: [
          { id: "a", text: "Jenderal Ahmad Yani", is_correct: false },
          { id: "b", text: "Panglima Besar Jenderal Soedirman", is_correct: true, explanation: "Jenderal Soedirman adalah kader sejati pandu HW." },
          { id: "c", text: "Bung Tomo", is_correct: false },
          { id: "d", text: "Pangeran Diponegoro", is_correct: false },
        ],
        hint_text: "Beliau memimpin perang gerilya dengan ditandu.",
        points_reward: 10,
        xp_reward: 20,
        appreciation_message: "Hebat! Semangat patriotisme Jenderal Soedirman patut kita teladani.",
      },
    ],
  },
];
