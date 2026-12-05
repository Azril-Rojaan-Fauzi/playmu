import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen, GraduationCap, Sparkles } from "lucide-react";
import { ArabesquePattern } from "@/components/decorations/ArabesquePattern";
import { IslamicCrescent } from "@/components/decorations/IslamicCrescent";
import { SunIcon } from "@/components/decorations/SunIcon";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { KemuhammadiyahanViiBab2 } from "@/components/materi/KemuhammadiyahanViiBab2";

const VALID_GATES = {
  "al-islam": {
    title: "Materi Gerbang Al-Islam",
    subtitle: "Al-Qur'an, Akidah, Akhlak & Fiqih Ibadah",
    badge: "Gerbang Al-Islam",
    isAlIslam: true,
  },
  kemuhammadiyahan: {
    title: "Materi Gerbang Kemuhammadiyahan",
    subtitle: "Sejarah, Tokoh, Amal Usaha & Kepribadian Muhammadiyah",
    badge: "Gerbang Kemuhammadiyahan",
    isAlIslam: false,
  },
} as const;

const VALID_GRADES = {
  vii: "Kelas VII",
  viii: "Kelas VIII",
  ix: "Kelas IX",
} as const;

type GateSlug = keyof typeof VALID_GATES;
type GradeSlug = keyof typeof VALID_GRADES;

async function MateriPageContent({
  params,
}: {
  params: Promise<{ gate: string; grade: string }>;
}) {
  const { gate, grade } = await params;
  const gateKey = gate.toLowerCase() as GateSlug;
  const gradeKey = grade.toLowerCase() as GradeSlug;

  const gateInfo = VALID_GATES[gateKey];
  const gradeLabel = VALID_GRADES[gradeKey];

  if (!gateInfo || !gradeLabel) {
    notFound();
  }

  const otherGate: GateSlug =
    gateKey === "al-islam" ? "kemuhammadiyahan" : "al-islam";

  return (
    <div className="relative min-h-screen bg-playmu-cream text-playmu-navy">
      <ArabesquePattern className="fixed inset-0 h-full w-full text-playmu-navy opacity-15" />

      <header className="relative z-20 border-b border-playmu-cream-dark bg-playmu-cream/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-bold text-playmu-navy/80 hover:text-playmu-navy transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Beranda</span>
          </Link>

          <Link href="/join">
            <Button variant="gold" size="sm">
              Masuk Quiz Siswa
            </Button>
          </Link>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-5xl px-4 py-8 space-y-6 sm:px-6">
        {/* Banner Header Materi */}
        <Card
          variant="white"
          className={
            gateInfo.isAlIslam
              ? "border-2 border-playmu-sky bg-gradient-to-br from-playmu-sky-light/50 via-white to-playmu-cream"
              : "border-2 border-playmu-sage bg-gradient-to-br from-playmu-sage-soft/50 via-white to-playmu-cream"
          }
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div
                className={
                  gateInfo.isAlIslam
                    ? "flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-playmu-navy shadow-md"
                    : "flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-playmu-sage-dark shadow-md"
                }
              >
                {gateInfo.isAlIslam ? (
                  <IslamicCrescent size={34} className="text-playmu-gold" />
                ) : (
                  <SunIcon size={36} className="text-playmu-gold" />
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={gateInfo.isAlIslam ? "navy" : "sage"}>
                    {gateInfo.badge}
                  </Badge>
                  <Badge variant="gold">{gradeLabel}</Badge>
                </div>
                <h1 className="mt-1.5 text-2xl font-extrabold text-playmu-navy sm:text-3xl">
                  {gateInfo.title} — {gradeLabel}
                </h1>
                <p className="text-xs text-playmu-navy/75 sm:text-sm">
                  {gateInfo.subtitle}
                </p>
              </div>
            </div>

            <Link href={`/materi/${otherGate}/${gradeKey}`}>
              <Button variant="outline" size="sm">
                <Sparkles className="h-4 w-4" />
                <span>
                  Buka{" "}
                  {otherGate === "al-islam" ? "Al-Islam" : "Kemuhammadiyahan"}
                </span>
              </Button>
            </Link>
          </div>

          {/* Navigasi Cepat Kelas VII, VIII, IX */}
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-playmu-navy/10 pt-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-playmu-navy/70 mr-1">
              <GraduationCap className="h-4 w-4" />
              Pilih Jenjang:
            </span>
            {(Object.keys(VALID_GRADES) as GradeSlug[]).map((g) => (
              <Link
                key={g}
                href={`/materi/${gateKey}/${g}`}
                className={
                  g === gradeKey
                    ? "rounded-xl bg-playmu-navy px-3.5 py-1.5 text-xs font-extrabold text-white shadow-xs"
                    : "rounded-xl border border-playmu-cream-dark bg-white px-3.5 py-1.5 text-xs font-bold text-playmu-navy hover:bg-playmu-sky-light/50 transition-colors"
                }
              >
                {VALID_GRADES[g]}
              </Link>
            ))}
          </div>
        </Card>

        {/* Konten Materi */}
        {gateKey === "kemuhammadiyahan" && gradeKey === "vii" ? (
          <KemuhammadiyahanViiBab2 />
        ) : (
          <Card variant="white" className="border-playmu-cream-dark">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <BookOpen className="h-5 w-5 text-playmu-gold-dark" />
                <span>Daftar Materi {gradeLabel}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-2xl border-2 border-dashed border-playmu-navy/20 bg-playmu-cream/40 p-8 text-center space-y-2">
                <p className="text-sm font-bold text-playmu-navy">
                  Halaman materi {gateInfo.badge} ({gradeLabel}) siap diisi.
                </p>
                <p className="text-xs text-playmu-navy/70">
                  Silakan kirimkan materi pembelajaran untuk {gateInfo.badge}{" "}
                  {gradeLabel} agar ditampilkan di halaman ini.
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}

export default function MateriPage({
  params,
}: {
  params: Promise<{ gate: string; grade: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-playmu-cream text-playmu-navy">
          <div className="text-center space-y-3">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-playmu-sky border-t-playmu-navy" />
            <p className="text-sm font-bold">Memuat Halaman Materi...</p>
          </div>
        </div>
      }
    >
      <MateriPageContent params={params} />
    </Suspense>
  );
}
