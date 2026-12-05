import Link from "next/link";
import { IslamicCrescent } from "@/components/decorations/IslamicCrescent";
import { SunIcon } from "@/components/decorations/SunIcon";
import { LanternIcon } from "@/components/decorations/LanternIcon";
import { BookOpen, Sparkles } from "lucide-react";

const GRADES = [
  { slug: "vii", label: "Kelas VII" },
  { slug: "viii", label: "Kelas VIII" },
  { slug: "ix", label: "Kelas IX" },
];

/**
 * Ilustrasi dua gerbang utama PlayMU:
 * Gerbang Al-Islam (kiri) dan Gerbang Kemuhammadiyahan (kanan).
 */
export function TwoGatesIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-4xl">
      {/* Lentera gantung dekoratif */}
      <div className="pointer-events-none hidden sm:flex justify-between px-12 -mb-4">
        <LanternIcon size={36} className="text-playmu-gold-dark/70" />
        <LanternIcon size={36} className="text-playmu-gold-dark/70" />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6">
        {/* Gerbang 1: Al-Islam */}
        <div className="group relative overflow-hidden rounded-t-[3rem] rounded-b-3xl border-2 border-playmu-sky bg-gradient-to-b from-playmu-sky-light via-white to-playmu-cream p-6 shadow-md transition-transform duration-300 hover:-translate-y-1">
          {/* Lengkungan gerbang atas */}
          <div className="mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full border-4 border-playmu-sky bg-playmu-navy shadow-inner">
            <IslamicCrescent size={46} className="text-playmu-gold" />
          </div>

          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-playmu-sky/40 px-3 py-1 text-xs font-bold text-playmu-navy">
              <BookOpen className="h-3.5 w-3.5" />
              Gerbang Pertama
            </span>
            <h2 className="mt-3 text-xl font-extrabold text-playmu-navy sm:text-2xl">
              Gerbang Al-Islam
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-playmu-navy/80">
              Jelajahi kisah Al-Qur&apos;an, kekuatan Akidah, keindahan Akhlak, dan tuntunan Fiqih ibadah dalam misi interaktif.
            </p>
          </div>

          {/* Tombol Materi per Kelas */}
          <div className="mt-5 border-t border-playmu-sky/50 pt-4 space-y-2.5">
            <p className="text-center text-xs font-extrabold text-playmu-navy">
              Baca Materi Al-Islam:
            </p>
            <div className="grid grid-cols-3 gap-2">
              {GRADES.map((g) => (
                <Link
                  key={g.slug}
                  href={`/materi/al-islam/${g.slug}`}
                  className="inline-flex items-center justify-center rounded-xl border-2 border-playmu-navy/20 bg-white px-2.5 py-2 text-xs font-extrabold text-playmu-navy shadow-2xs transition-all hover:border-playmu-navy hover:bg-playmu-navy hover:text-white"
                >
                  {g.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Gerbang 2: Kemuhammadiyahan */}
        <div className="group relative overflow-hidden rounded-t-[3rem] rounded-b-3xl border-2 border-playmu-sage bg-gradient-to-b from-playmu-sage-soft via-white to-playmu-cream p-6 shadow-md transition-transform duration-300 hover:-translate-y-1">
          {/* Lengkungan gerbang atas */}
          <div className="mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full border-4 border-playmu-sage bg-playmu-sage-dark shadow-inner">
            <SunIcon size={50} className="text-playmu-gold" />
          </div>

          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-playmu-sage-soft px-3 py-1 text-xs font-bold text-playmu-sage-dark border border-playmu-sage/40">
              <Sparkles className="h-3.5 w-3.5" />
              Gerbang Kedua
            </span>
            <h2 className="mt-3 text-xl font-extrabold text-playmu-navy sm:text-2xl">
              Gerbang Kemuhammadiyahan
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-playmu-navy/80">
              Kenali perjuangan KH. Ahmad Dahlan, sejarah persyarikatan, amal usaha, dan karakter pelajar berkemajuan.
            </p>
          </div>

          {/* Tombol Materi per Kelas */}
          <div className="mt-5 border-t border-playmu-sage/40 pt-4 space-y-2.5">
            <p className="text-center text-xs font-extrabold text-playmu-sage-dark">
              Baca Materi Kemuhammadiyahan:
            </p>
            <div className="grid grid-cols-3 gap-2">
              {GRADES.map((g) => (
                <Link
                  key={g.slug}
                  href={`/materi/kemuhammadiyahan/${g.slug}`}
                  className="inline-flex items-center justify-center rounded-xl border-2 border-playmu-sage/40 bg-white px-2.5 py-2 text-xs font-extrabold text-playmu-sage-dark shadow-2xs transition-all hover:border-playmu-sage-dark hover:bg-playmu-sage-dark hover:text-white"
                >
                  {g.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
