import { IslamicCrescent } from "@/components/decorations/IslamicCrescent";
import { SunIcon } from "@/components/decorations/SunIcon";
import { LanternIcon } from "@/components/decorations/LanternIcon";
import { BookOpen, Sparkles } from "lucide-react";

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

          {/* Pilar bawah gerbang */}
          <div className="mt-5 flex items-center justify-center gap-2 border-t border-playmu-sky/50 pt-3 text-xs font-semibold text-playmu-navy/70">
            <span>Al-Qur&apos;an</span>
            <span>•</span>
            <span>Akidah</span>
            <span>•</span>
            <span>Akhlak</span>
            <span>•</span>
            <span>Fiqih</span>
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

          {/* Pilar bawah gerbang */}
          <div className="mt-5 flex items-center justify-center gap-2 border-t border-playmu-sage/40 pt-3 text-xs font-semibold text-playmu-sage-dark">
            <span>Sejarah</span>
            <span>•</span>
            <span>Tokoh</span>
            <span>•</span>
            <span>Amal Usaha</span>
            <span>•</span>
            <span>IPM</span>
          </div>
        </div>
      </div>
    </div>
  );
}
