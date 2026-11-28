import Link from "next/link";
import { Compass, Gamepad2, Gift, Award, ArrowRight, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { ArabesquePattern } from "@/components/decorations/ArabesquePattern";
import { IslamicCrescent } from "@/components/decorations/IslamicCrescent";
import { SunIcon } from "@/components/decorations/SunIcon";
import { TwoGatesIllustration } from "@/components/landing/TwoGatesIllustration";
import { MascotGreeting } from "@/components/landing/MascotGreeting";

const features = [
  {
    title: "Peta Petualangan",
    description:
      "Alur belajar bertahap untuk kelas VII, VIII, dan IX dengan dua gerbang utama: Al-Islam dan Kemuhammadiyahan.",
    icon: Compass,
    accent: "bg-playmu-sky-light text-playmu-navy",
    cardVariant: "white" as const,
  },
  {
    title: "Tantangan Edukatif",
    description:
      "Dua mode kuis seru: Siapa Cepat untuk ketangkasan, serta Siapa Tepat dengan sistem anti-macet dan petunjuk belajar.",
    icon: Gamepad2,
    accent: "bg-playmu-sage-soft text-playmu-sage-dark",
    cardVariant: "white" as const,
  },
  {
    title: "Peti Misteri & Kartu Kasus",
    description:
      "Buka peti kejutan berisi hikmah dan selesaikan studi kasus akhlak sehari-hari untuk melatih nalar kritis Islami.",
    icon: Gift,
    accent: "bg-playmu-gold/25 text-playmu-gold-dark",
    cardVariant: "white" as const,
  },
  {
    title: "Apresiasi Prestasi",
    description:
      "Kumpulkan 5 lencana kehormatan dan pesan apresiasi khusus dari guru tanpa tekanan peringkat publik.",
    icon: Award,
    accent: "bg-playmu-navy/10 text-playmu-navy",
    cardVariant: "white" as const,
  },
];

export default function Home() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-playmu-cream text-playmu-navy">
      {/* Ornamen latar belakang halus */}
      <ArabesquePattern className="fixed inset-0 h-full w-full text-playmu-navy opacity-25" />

      {/* Top Navigation */}
      <header className="relative z-20 border-b border-playmu-cream-dark bg-playmu-cream/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-playmu-navy shadow-sm">
              <SunIcon size={26} className="text-playmu-gold" />
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight text-playmu-navy">
                Play<span className="text-playmu-gold-dark">MU</span>
              </span>
              <p className="hidden text-[11px] font-medium text-playmu-navy/70 sm:block">
                The Islamic Learning Adventure
              </p>
            </div>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/teacher/login"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-playmu-navy transition-colors hover:bg-playmu-sky-light"
            >
              <GraduationCap className="h-4 w-4" />
              <span>Portal Guru</span>
            </Link>
            <Link href="/join">
              <Button variant="gold" size="sm" className="min-h-[44px] px-4">
                Masuk Siswa
              </Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1">
        {/* Hero Section */}
        <section className="mx-auto max-w-6xl px-4 pb-12 pt-10 sm:px-6 sm:pt-14 lg:pt-16">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-playmu-sky bg-playmu-sky-light/80 px-4 py-1.5 text-xs font-bold text-playmu-navy sm:text-sm">
              <IslamicCrescent size={18} className="text-playmu-gold-dark" />
              <span>Pembelajaran PAI &amp; Kemuhammadiyahan SMP</span>
            </div>

            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-playmu-navy sm:text-5xl">
              Two Gates. One Adventure. Endless Learning.
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-playmu-navy/80 sm:text-lg">
              Belajar Pendidikan Agama Islam dan Kemuhammadiyahan jadi lebih seru, bermakna, dan menyenangkan. Masuk dengan kode kelas dari gurumu dan mulai petualanganmu!
            </p>

            {/* Primary & Secondary CTA */}
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
              <Link href="/join" className="w-full sm:w-auto">
                <Button variant="gold" size="lg" block className="shadow-md">
                  <span>Mulai Petualangan</span>
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link href="/teacher/login" className="w-full sm:w-auto">
                <Button variant="outline" size="lg" block>
                  <GraduationCap className="h-5 w-5" />
                  <span>Portal Guru</span>
                </Button>
              </Link>
            </div>
          </div>

          {/* Two Gates Illustration */}
          <div className="mt-12">
            <TwoGatesIllustration />
          </div>

          {/* Mascot Greeting */}
          <div className="mt-10">
            <MascotGreeting />
          </div>
        </section>

        {/* Features Highlights */}
        <section className="border-t border-playmu-cream-dark bg-white/70 py-14 sm:py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-2xl font-extrabold text-playmu-navy sm:text-3xl">
                Petualangan Belajar yang Bermakna
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-playmu-navy/75 sm:text-base">
                Dirancang khusus agar setiap siswa SMP dapat belajar sesuai kecepatannya, tanpa rasa takut salah.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((item) => {
                const Icon = item.icon;
                return (
                  <Card
                    key={item.title}
                    variant={item.cardVariant}
                    hoverable
                    className="flex flex-col border-playmu-cream-dark"
                  >
                    <CardHeader className="mb-2">
                      <div
                        className={`mb-3 inline-flex h-12 w-12 items-center justify-center rounded-xl ${item.accent}`}
                      >
                        <Icon className="h-6 w-6" />
                      </div>
                      <CardTitle>{item.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="leading-relaxed">
                      {item.description}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Footer Islami Edukatif */}
      <footer className="relative z-10 border-t border-playmu-navy-light/20 bg-playmu-navy text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-center sm:flex-row sm:px-6 sm:text-left">
          <div className="flex items-center gap-3">
            <SunIcon size={28} className="shrink-0 text-playmu-gold" />
            <div>
              <p className="text-sm font-bold text-white">
                PlayMU — The Islamic Learning Adventure
              </p>
              <p className="text-xs text-playmu-sky">
                &ldquo;Sebaik-baik manusia adalah yang paling bermanfaat bagi orang lain.&rdquo;
              </p>
            </div>
          </div>

          <p className="text-xs text-white/70">
            Media Pembelajaran Interaktif PAI &amp; Kemuhammadiyahan SMP
          </p>
        </div>
      </footer>
    </div>
  );
}
