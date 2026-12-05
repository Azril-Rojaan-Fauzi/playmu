"use client";

import { useState } from "react";
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  Compass,
  Globe2,
  GraduationCap,
  HeartHandshake,
  Lightbulb,
  Scale,
  ShieldCheck,
  Sparkles,
  Sprout,
  Star,
  UserCheck,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { cn } from "@/lib/utils";

type SectionTab = "riwayat" | "peran" | "teladan";

const TIMELINE_EVENTS = [
  {
    era: "1 Agustus 1868",
    sub: "1 Syawal 1285 H • Kauman, Yogyakarta",
    title: "Kelahiran Muhammad Darwis",
    desc: "KH Ahmad Dahlan lahir dengan nama kecil Muhammad Darwis. Ayahnya bernama KH Abu Bakar (imam dan khatib Masjid Besar Kauman Yogyakarta) dan ibunya bernama Siti Aminah (putri KH Ibrahim, penghulu besar di Yogyakarta). Ia memiliki lima saudara perempuan dan satu saudara laki-laki.",
    badge: "Masa Kecil",
  },
  {
    era: "Usia 8 Tahun",
    sub: "Tekun Belajar & Terampil",
    title: "Khatam Al-Qur'an & Gemar Berkarya",
    desc: "Sejak kecil Darwis menunjukkan semangat belajar yang tinggi dengan berguru kepada ayah dan guru-guru kampung. Pada usia delapan tahun ia sudah khatam membaca Al-Qur'an. Selain tekun belajar, ia terampil membuat mainan seperti layang-layang dan gasing serta senang bermain bersama teman-temannya.",
    badge: "Inspirasi Pelajar",
  },
  {
    era: "Masa Remaja",
    sub: "Mendalami Ilmu Agama",
    title: "Menuntut Ilmu dari Para Ulama",
    desc: "Saat remaja, Darwis memperdalam Al-Qur'an, ilmu fikih kepada KH Muhammad Saleh, ilmu nahwu kepada KH Muhsin, serta memperdalam ilmu agama kepada KH Abdul Hamid dan KH Muhammad Nuh.",
    badge: "Semangat Ilmu",
  },
  {
    era: "1889 M & Makkah",
    sub: "Menikah & Memperoleh Gelar Haji Ahmad Dahlan",
    title: "Menikahi Siti Walidah & Berguru di Tanah Suci",
    desc: "Pada tahun 1889 M, Darwis menikah dengan Siti Walidah, putri KH Muhammad Fadhil. Ia menunaikan ibadah haji dan kembali ke Tanah Suci untuk umrah serta bertemu para ulama hingga memperoleh ijazah Haji Ahmad Dahlan. Sepulang dari Makkah, ia membantu ayahnya mengajar para santri dan dikenal sebagai KH Ahmad Dahlan.",
    badge: "Titik Balik",
  },
  {
    era: "23 Februari 1923",
    sub: "Yogyakarta",
    title: "Wafat & Mewariskan Teladan Abadi",
    desc: "KH Ahmad Dahlan wafat pada tanggal 23 Februari 1923 di Yogyakarta. Perjuangannya dalam mengembangkan ajaran Islam dan memajukan masyarakat Indonesia menjadi teladan bagi generasi penerus.",
    badge: "Warisan Juang",
  },
];

const ROLES_DATA = [
  {
    id: "muhammadiyah",
    date: "18 November 1912 M / 8 Dzulhijjah 1330 H",
    title: "Mendirikan Organisasi Muhammadiyah",
    Icon: Building2,
    color: "bg-playmu-sage-soft text-playmu-sage-dark border-playmu-sage",
    summary:
      "Bertujuan menyebarkan pengajaran Nabi Muhammad saw. kepada masyarakat Indonesia dan memajukan pengetahuan anggotanya.",
    detail:
      "Dalam berdakwah, KH Ahmad Dahlan menggunakan cara sederhana namun bermakna, seperti pengajian Subuh berulang-ulang mengenai kandungan Surah Al-Ma'un. Beliau mengajak masyarakat mencari orang miskin dan anak yatim di sekitar tempat tinggal, lalu membantu mereka dengan makanan, pakaian, sabun, sikat gigi, dan tempat tinggal yang layak.",
  },
  {
    id: "pendidikan",
    date: "1 Desember 1911 M",
    title: "Menggagas Sistem Pendidikan Islam Modern",
    Icon: GraduationCap,
    color: "bg-playmu-sky-light text-playmu-navy border-playmu-sky",
    summary:
      "Memadukan pendidikan agama Islam dengan ilmu pengetahuan umum yang sebelumnya dipisahkan.",
    detail:
      "KH Ahmad Dahlan mendirikan sekolah pertama bernama Madrasah Ibtidaiyah Diniyah Islamiyah pada 1 Desember 1911 M. Gagasan pendidikan modern ini menjadi dasar berkembangnya sekolah dan madrasah Muhammadiyah di seluruh Indonesia hingga luar negeri.",
  },
  {
    id: "sosial",
    date: "Kepedulian Nyata",
    title: "Memberdayakan Sosial & Kemanusiaan",
    Icon: HeartHandshake,
    color: "bg-amber-50 text-amber-800 border-amber-300",
    summary:
      "Mendorong Muhammadiyah aktif membantu masyarakat yang membutuhkan secara terorganisir.",
    detail:
      "Bentuk kegiatan sosial yang dirintis meliputi pendirian rumah sakit, panti asuhan, lembaga amil zakat, infak, dan sedekah, serta berbagai lembaga sosial lainnya demi kesejahteraan umat.",
  },
  {
    id: "kemandirian",
    date: "Berdiri di Atas Kaki Sendiri",
    title: "Membangun Kemandirian Umat",
    Icon: Sprout,
    color: "bg-emerald-50 text-emerald-800 border-emerald-300",
    summary:
      "Menekankan kemandirian umat dalam bidang pendidikan, ekonomi, dan sosial tanpa bergantung pada pihak lain.",
    detail:
      "Muhammadiyah terus mendorong kewirausahaan, jihad ekonomi, serta pengembangan ekonomi umat agar masyarakat mampu berdiri secara mandiri dan berdaya.",
  },
  {
    id: "keberagaman",
    date: "Harmoni Kebangsaan",
    title: "Menghargai Keberagaman & Toleransi",
    Icon: Globe2,
    color: "bg-indigo-50 text-indigo-800 border-indigo-300",
    summary:
      "Meskipun merupakan gerakan Islam reformis, beliau mengajarkan pentingnya toleransi antaragama.",
    detail:
      "KH Ahmad Dahlan membangun hubungan yang harmonis dan dialog antarumat beragama sebagai landasan menjaga kerukunan masyarakat Indonesia.",
  },
];

const PERSONALITY_VALUES = [
  {
    id: "ibadah",
    title: "Ketekunan dalam Beribadah",
    Icon: Star,
    desc: "Tekun menjalankan kewajiban agama seperti salat, puasa, dan ibadah lainnya untuk meningkatkan ketakwaan kepada Allah Swt.",
    example:
      "Melaksanakan salat lima waktu tepat waktu, rajin membaca Al-Qur'an, dan berdoa sebelum belajar.",
  },
  {
    id: "sederhana",
    title: "Kesederhanaan",
    Icon: ShieldCheck,
    desc: "Meski mendirikan organisasi besar, KH Ahmad Dahlan tetap hidup sederhana dalam berpakaian, tempat tinggal, dan pengelolaan harta.",
    example:
      "Menggunakan uang saku sesuai kebutuhan dan tidak berlebihan dalam membeli barang.",
  },
  {
    id: "gigih",
    title: "Kegigihan (Pantang Menyerah)",
    Icon: Compass,
    desc: "Tetap berjuang memperjuangkan kemajuan umat meski menghadapi ancaman dan penolakan, dengan mengorbankan harta, pikiran, dan tenaga.",
    example:
      "Tidak mudah menyerah ketika menghadapi kesulitan belajar dan terus berusaha memperbaiki diri.",
  },
  {
    id: "adil",
    title: "Keadilan",
    Icon: Scale,
    desc: "Memperlakukan semua orang secara adil tanpa memandang status sosial, ekonomi, maupun suku bangsa.",
    example:
      "Membagi tugas kelompok secara merata dan tidak membeda-bedakan teman di sekolah.",
  },
  {
    id: "mandiri",
    title: "Kemandirian",
    Icon: UserCheck,
    desc: "Memberi contoh nyata dengan mendirikan lembaga pendidikan dan sosial yang berdiri sendiri tanpa bergantung pada pihak lain.",
    example:
      "Mengerjakan tugas sekolah sendiri, bertanggung jawab atas kewajiban, dan tidak selalu bergantung pada orang lain.",
  },
  {
    id: "toleransi",
    title: "Toleransi dan Kebinekaan",
    Icon: Users,
    desc: "Menjaga hubungan harmonis dan saling menghormati dalam keberagaman masyarakat.",
    example:
      "Menghormati perbedaan agama, suku, pendapat, dan budaya serta menjaga kerukunan di lingkungan sekolah.",
  },
];

const MINI_CHECK_QUESTIONS = [
  {
    q: "Siapa nama kecil KH Ahmad Dahlan?",
    options: ["Muhammad Darwis", "Muhammad Saleh", "KH Abu Bakar", "Haji Ibrahim"],
    correctIndex: 0,
    explanation:
      "Nama kecil KH Ahmad Dahlan adalah Muhammad Darwis, lahir di Kauman Yogyakarta pada 1 Agustus 1868.",
  },
  {
    q: "Pada tanggal berapakah organisasi Muhammadiyah didirikan?",
    options: [
      "1 Desember 1911",
      "18 November 1912",
      "23 Februari 1923",
      "1 Agustus 1868",
    ],
    correctIndex: 1,
    explanation:
      "Muhammadiyah didirikan pada 18 November 1912 M (8 Dzulhijjah 1330 H), sedangkan Madrasah Ibtidaiyah Diniyah Islamiyah didirikan pada 1 Desember 1911 M.",
  },
  {
    q: "Surah apa yang diajarkan berulang kali oleh KH Ahmad Dahlan untuk menggerakkan kepedulian sosial?",
    options: ["Surah Al-Fatihah", "Surah Al-Ikhlas", "Surah Al-Ma'un", "Surah Al-Kautsar"],
    correctIndex: 2,
    explanation:
      "Melalui pengajian Surah Al-Ma'un, KH Ahmad Dahlan mengajak masyarakat menyantuni fakir miskin dan anak yatim secara nyata.",
  },
];

export function KemuhammadiyahanViiBab2() {
  const [activeTab, setActiveTab] = useState<SectionTab>("riwayat");
  const [visitedTabs, setVisitedTabs] = useState<SectionTab[]>(["riwayat"]);
  const [expandedRoleId, setExpandedRoleId] = useState<string>("muhammadiyah");
  const [checkedValues, setCheckedValues] = useState<string[]>([]);
  const [miniAnswers, setMiniAnswers] = useState<Record<number, number>>({});

  const switchTab = (tab: SectionTab) => {
    setActiveTab(tab);
    setVisitedTabs((prev) => (prev.includes(tab) ? prev : [...prev, tab]));
  };

  const toggleValueCheck = (id: string) => {
    setCheckedValues((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const progressPct = Math.round((visitedTabs.length / 3) * 100);

  return (
    <div className="space-y-6">
      {/* Hero Bab II */}
      <Card
        variant="white"
        className="overflow-hidden border-2 border-playmu-sage bg-gradient-to-br from-playmu-sage-soft/60 via-white to-playmu-cream shadow-md"
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="sage">BAB II • Kemuhammadiyahan Kelas VII</Badge>
              <Badge variant="gold">Materi Interaktif</Badge>
            </div>
            <span className="text-xs font-extrabold text-playmu-sage-dark">
              Progres Baca: {visitedTabs.length}/3 Bagian ({progressPct}%)
            </span>
          </div>

          <div>
            <h2 className="text-xl font-extrabold text-playmu-navy sm:text-2xl leading-snug">
              Meneladani Kiprah KH Ahmad Dahlan: Menjadi Generasi Pelopor yang Gigih dan Mandiri
            </h2>
            <p className="mt-1.5 text-sm text-playmu-navy/75 leading-relaxed">
              Pelajari kisah inspiratif pendiri Muhammadiyah dari masa kecil di Kauman hingga perjuangan dakwah, pendidikan modern, dan nilai keteladanan untuk pelajar SMP.
            </p>
          </div>

          <ProgressBar value={progressPct} size="md" showLabel />

          {/* Quick Fact Chips */}
          <div className="grid grid-cols-2 gap-2.5 pt-1 sm:grid-cols-4">
            {[
              { label: "Lahir", value: "1 Agustus 1868" },
              { label: "Nama Kecil", value: "Muhammad Darwis" },
              { label: "Sekolah Pertama", value: "1 Desember 1911" },
              { label: "Berdiri Muhammadiyah", value: "18 November 1912" },
            ].map((fact) => (
              <div
                key={fact.label}
                className="rounded-xl border border-playmu-sage/40 bg-white/90 px-3 py-2 shadow-2xs"
              >
                <p className="text-[10px] font-bold uppercase tracking-wider text-playmu-navy/55">
                  {fact.label}
                </p>
                <p className="mt-0.5 text-xs font-extrabold text-playmu-navy">
                  {fact.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Tab Navigasi 3 Bagian Materi */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {[
          {
            id: "riwayat" as SectionTab,
            step: "Bagian A",
            title: "Riwayat Hidup",
            Icon: Calendar,
          },
          {
            id: "peran" as SectionTab,
            step: "Bagian B",
            title: "Peran Memajukan Muhammadiyah",
            Icon: Building2,
          },
          {
            id: "teladan" as SectionTab,
            step: "Bagian C",
            title: "Nilai Kepribadian & Teladan",
            Icon: Award,
          },
        ].map((tab) => {
          const active = activeTab === tab.id;
          const visited = visitedTabs.includes(tab.id);
          const Icon = tab.Icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => switchTab(tab.id)}
              className={cn(
                "flex items-center gap-3 rounded-2xl border-2 p-3.5 text-left transition-all cursor-pointer",
                active
                  ? "border-playmu-navy bg-playmu-navy text-white shadow-md"
                  : "border-playmu-cream-dark bg-white text-playmu-navy hover:border-playmu-sage"
              )}
            >
              <div
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                  active
                    ? "bg-playmu-gold text-playmu-navy-dark"
                    : "bg-playmu-sage-soft text-playmu-sage-dark"
                )}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <span
                    className={cn(
                      "text-[10px] font-bold uppercase tracking-wider",
                      active ? "text-playmu-gold" : "text-playmu-navy/55"
                    )}
                  >
                    {tab.step}
                  </span>
                  {visited && (
                    <CheckCircle2
                      className={cn(
                        "h-3.5 w-3.5",
                        active ? "text-playmu-gold" : "text-playmu-sage-dark"
                      )}
                    />
                  )}
                </div>
                <p className="truncate text-xs font-extrabold sm:text-sm">
                  {tab.title}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* BAGIAN A: RIWAYAT HIDUP (TIMELINE) */}
      {activeTab === "riwayat" && (
        <Card variant="white" className="border-playmu-cream-dark space-y-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calendar className="h-5 w-5 text-playmu-sage-dark" />
              <span>A. Jejak Perjalanan Hidup KH Ahmad Dahlan</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="relative space-y-4 pl-6 before:absolute before:bottom-3 before:left-[11px] before:top-3 before:w-0.5 before:bg-playmu-sage/50">
              {TIMELINE_EVENTS.map((ev, idx) => (
                <div
                  key={ev.era}
                  className="relative rounded-2xl border border-playmu-cream-dark bg-playmu-cream/35 p-4 transition-all hover:bg-white hover:shadow-xs"
                >
                  <span className="absolute -left-6 top-5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-playmu-sage-dark text-[11px] font-extrabold text-white shadow-xs">
                    {idx + 1}
                  </span>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-extrabold text-playmu-sage-dark">
                        {ev.era}
                      </span>
                      <p className="text-[11px] font-medium text-playmu-navy/60">
                        {ev.sub}
                      </p>
                    </div>
                    <Badge variant="gold">{ev.badge}</Badge>
                  </div>
                  <h3 className="mt-2 text-base font-extrabold text-playmu-navy">
                    {ev.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-playmu-navy/80">
                    {ev.desc}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex justify-end">
              <Button
                type="button"
                variant="gold"
                size="sm"
                onClick={() => switchTab("peran")}
              >
                <span>Lanjut ke Bagian B: Peran Muhammadiyah</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* BAGIAN B: PERAN MEMAJUKAN MUHAMMADIYAH */}
      {activeTab === "peran" && (
        <div className="space-y-4">
          {/* Highlight Keberanian Meluruskan Arah Kiblat */}
          <Card
            variant="cream"
            className="border-2 border-playmu-gold bg-gradient-to-r from-amber-50 via-playmu-cream to-white"
          >
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-playmu-gold text-playmu-navy-dark shadow-xs">
                <Lightbulb className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-playmu-gold-dark">
                  Kisah Pelopor Pembaruan
                </span>
                <h3 className="text-base font-extrabold text-playmu-navy">
                  Ketelitian &amp; Keberanian Menentukan Arah Kiblat
                </h3>
                <p className="text-sm leading-relaxed text-playmu-navy/80">
                  KH Ahmad Dahlan berjuang memurnikan ajaran Islam agar masyarakat terhindar dari kebodohan, kemiskinan, dan penjajahan. Salah satu contohnya adalah keberanian beliau menyampaikan gagasan penentuan arah kiblat salat yang sebenarnya kepada para ulama, meski menghadapi berbagai penolakan dan tantangan.
                </p>
              </div>
            </div>
          </Card>

          <Card variant="white" className="border-playmu-cream-dark space-y-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Building2 className="h-5 w-5 text-playmu-sage-dark" />
                <span>B. 5 Peran Utama KH Ahmad Dahlan</span>
              </CardTitle>
              <p className="text-xs text-playmu-navy/65">
                Klik setiap kartu di bawah ini untuk membaca penjelasan lengkapnya!
              </p>
            </CardHeader>
            <CardContent className="space-y-3">
              {ROLES_DATA.map((role, idx) => {
                const isOpen = expandedRoleId === role.id;
                const Icon = role.Icon;
                return (
                  <div
                    key={role.id}
                    className={cn(
                      "rounded-2xl border-2 transition-all",
                      isOpen
                        ? "border-playmu-navy bg-white shadow-sm"
                        : "border-playmu-cream-dark bg-playmu-cream/25 hover:border-playmu-sky"
                    )}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedRoleId(isOpen ? "" : role.id)
                      }
                      className="flex w-full items-start gap-3.5 p-4 text-left cursor-pointer"
                    >
                      <div
                        className={cn(
                          "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border",
                          role.color
                        )}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-[11px] font-bold text-playmu-navy/55">
                          Peran #{idx + 1} • {role.date}
                        </span>
                        <h3 className="text-sm font-extrabold text-playmu-navy sm:text-base">
                          {role.title}
                        </h3>
                        <p className="mt-0.5 text-xs text-playmu-navy/75">
                          {role.summary}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-lg bg-playmu-cream px-2.5 py-1 text-[11px] font-bold text-playmu-navy">
                        {isOpen ? "Tutup" : "Detail"}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="border-t border-playmu-cream-dark bg-playmu-sky-light/20 px-4 py-3 text-sm leading-relaxed text-playmu-navy/85">
                        {role.detail}
                      </div>
                    )}
                  </div>
                );
              })}

              <div className="flex justify-end pt-2">
                <Button
                  type="button"
                  variant="gold"
                  size="sm"
                  onClick={() => switchTab("teladan")}
                >
                  <span>Lanjut ke Bagian C: Nilai Kepribadian</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* BAGIAN C: NILAI KEPRIBADIAN & AKSI NYATA */}
      {activeTab === "teladan" && (
        <Card variant="white" className="border-playmu-cream-dark space-y-5">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Award className="h-5 w-5 text-playmu-gold-dark" />
                  <span>C. Meneladani Nilai Kepribadian KH Ahmad Dahlan</span>
                </CardTitle>
                <p className="mt-0.5 text-xs text-playmu-navy/65">
                  Tandai nilai kebaikan yang siap kamu praktikkan di sekolah dan di rumah!
                </p>
              </div>
              <Badge variant="sage">
                {checkedValues.length}/{PERSONALITY_VALUES.length} Nilai Diteladani
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {PERSONALITY_VALUES.map((val) => {
                const Icon = val.Icon;
                const isChecked = checkedValues.includes(val.id);
                return (
                  <div
                    key={val.id}
                    className={cn(
                      "flex flex-col justify-between rounded-2xl border-2 p-4 transition-all",
                      isChecked
                        ? "border-playmu-sage-dark bg-playmu-sage-soft/35 shadow-xs"
                        : "border-playmu-cream-dark bg-white"
                    )}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-playmu-navy text-playmu-gold">
                          <Icon className="h-4 w-4" />
                        </div>
                        <h3 className="text-sm font-extrabold text-playmu-navy sm:text-base">
                          {val.title}
                        </h3>
                      </div>

                      <p className="text-xs leading-relaxed text-playmu-navy/80">
                        {val.desc}
                      </p>

                      <div className="rounded-xl border border-playmu-gold/30 bg-playmu-cream/60 px-3 py-2 text-xs">
                        <span className="font-extrabold text-playmu-gold-dark">
                          Contoh Penerapan:{" "}
                        </span>
                        <span className="text-playmu-navy/85">{val.example}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleValueCheck(val.id)}
                      className={cn(
                        "mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-extrabold transition-all cursor-pointer",
                        isChecked
                          ? "border-playmu-sage-dark bg-playmu-sage-dark text-white"
                          : "border-playmu-cream-dark bg-playmu-cream/40 text-playmu-navy hover:bg-playmu-sky-light/50"
                      )}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>
                        {isChecked ? "InsyaAllah Siap Teladani!" : "Tandai Siap Teladani"}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Mini Kuis Cek Pemahaman (Latihan Mandiri) */}
      <Card variant="white" className="border-2 border-playmu-sky-light space-y-4">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Sparkles className="h-5 w-5 text-playmu-gold-dark" />
              <span>Uji Pemahaman Singkat (Latihan Mandiri)</span>
            </CardTitle>
            <Badge variant="sky">
              {
                Object.entries(miniAnswers).filter(
                  ([idx, ans]) =>
                    MINI_CHECK_QUESTIONS[Number(idx)]?.correctIndex === ans
                ).length
              }
              /{MINI_CHECK_QUESTIONS.length} Benar
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {MINI_CHECK_QUESTIONS.map((item, qIdx) => {
            const picked = miniAnswers[qIdx];
            const answered = picked !== undefined;
            return (
              <div
                key={qIdx}
                className="rounded-2xl border border-playmu-cream-dark bg-playmu-cream/25 p-4 space-y-2.5"
              >
                <p className="text-sm font-extrabold text-playmu-navy">
                  {qIdx + 1}. {item.q}
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {item.options.map((opt, optIdx) => {
                    const isPicked = picked === optIdx;
                    const isCorrect = item.correctIndex === optIdx;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() =>
                          setMiniAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))
                        }
                        className={cn(
                          "rounded-xl border px-3 py-2 text-left text-xs font-bold transition-all cursor-pointer",
                          !answered &&
                            "border-playmu-sky-light bg-white hover:border-playmu-navy",
                          answered &&
                            isCorrect &&
                            "border-playmu-sage-dark bg-playmu-sage-soft text-playmu-sage-dark",
                          answered &&
                            isPicked &&
                            !isCorrect &&
                            "border-red-300 bg-red-50 text-red-700",
                          answered &&
                            !isPicked &&
                            !isCorrect &&
                            "border-slate-200 bg-white/60 opacity-60"
                        )}
                      >
                        {String.fromCharCode(65 + optIdx)}. {opt}
                      </button>
                    );
                  })}
                </div>
                {answered && (
                  <p className="rounded-lg bg-white px-3 py-2 text-xs text-playmu-navy/80">
                    <BookOpen className="mr-1.5 inline h-3.5 w-3.5 text-playmu-sage-dark" />
                    {item.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
