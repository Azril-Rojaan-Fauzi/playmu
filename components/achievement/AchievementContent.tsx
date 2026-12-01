"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { ArabesquePattern } from "@/components/decorations/ArabesquePattern";
import { LanternIcon } from "@/components/decorations/LanternIcon";
import BadgeGallery from "@/components/badges/BadgeGallery";

const ConfettiOverlay = dynamic(() => import("@/components/ConfettiOverlay"), {
  ssr: false,
});
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Award, Star, Zap, Target, ArrowLeft, Home } from "lucide-react";
import type { BadgeKey } from "@/types/database";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface AchievementSession {
  student_name: string;
  total_points: number;
  total_xp: number;
  current_level: number;
  last_active_at: string;
  accuracy: number;
}

interface AchievementBadge {
  id: string;
  badge_key: string;
  unlocked_at: string;
}

interface AchievementContentProps {
  data: {
    session: AchievementSession | null;
    badges: AchievementBadge[];
  };
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function AchievementContent({ data }: AchievementContentProps) {
  const router = useRouter();
  const [showConfetti, setShowConfetti] = useState(false);

  // Fire confetti on mount
  useEffect(() => {
    setShowConfetti(true);
  }, []);

  if (!data.session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-playmu-cream text-playmu-navy">
        <p className="text-sm font-medium">Data pencapaian tidak ditemukan.</p>
      </div>
    );
  }

  const { session, badges } = data;

  return (
    <div className="relative min-h-screen bg-playmu-cream px-4 py-8 text-playmu-navy overflow-hidden">
      <ArabesquePattern className="fixed inset-0 h-full w-full text-playmu-navy opacity-[0.06]" />

      {/* Confetti */}
      {showConfetti && <ConfettiOverlay />}

      <div className="relative z-10 mx-auto max-w-lg space-y-6">
        {/* ── Header ───────────────────────────────────── */}
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-playmu-gold/20 ring-4 ring-playmu-gold/30">
            <Award className="h-10 w-10 text-playmu-gold-dark" />
          </div>
          <h1 className="text-3xl font-extrabold">
            Selamat, {session.student_name}! 🎉
          </h1>
          <p className="text-sm text-playmu-navy/70">
            Kamu telah menyelesaikan misi petualangan ini. Alhamdulillah!
          </p>
        </div>

        {/* ── Summary Card ─────────────────────────────── */}
        <Card variant="white" className="border-playmu-gold/30 shadow-md">
          <h2 className="text-base font-bold mb-3 flex items-center gap-2">
            <Star className="h-5 w-5 text-playmu-gold" />
            Ringkasan Hasil Belajar
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <StatBox
              icon={<Target className="h-5 w-5 text-playmu-gold-dark" />}
              label="Total Poin"
              value={session.total_points.toLocaleString("id-ID")}
            />
            <StatBox
              icon={<Zap className="h-5 w-5 text-playmu-sage-dark" />}
              label="XP Diperoleh"
              value={`+${session.total_xp.toLocaleString("id-ID")}`}
            />
            <StatBox
              icon={<Award className="h-5 w-5 text-playmu-navy" />}
              label="Level"
              value={`Level ${session.current_level}`}
            />
            <StatBox
              icon={<Target className="h-5 w-5 text-emerald-600" />}
              label="Akurasi Jawaban"
              value={`${session.accuracy}%`}
            />
          </div>
        </Card>

        {/* ── Badges ───────────────────────────────────── */}
        {badges.length > 0 && (
          <Card variant="white" className="border-playmu-gold/30 shadow-md">
            <h2 className="text-base font-bold mb-3 flex items-center gap-2">
              <Award className="h-5 w-5 text-playmu-gold" />
              Lencana yang Dibuka
            </h2>
            <BadgeGallery badges={badges} />
          </Card>
        )}

        {/* ── Teacher Appreciation Card ────────────────── */}
        <Card
          variant="cream"
          className="border-2 border-playmu-gold/50 shadow-lg relative overflow-hidden"
        >
          {/* Decorative lanterns */}
          <div className="absolute -top-2 -left-2 opacity-20">
            <LanternIcon size={48} />
          </div>
          <div className="absolute -top-2 -right-2 opacity-15">
            <LanternIcon size={40} />
          </div>

          <div className="relative text-center space-y-2 py-2">
            <p className="text-xs font-bold text-playmu-gold-dark uppercase tracking-wider">
              ✨ Apresiasi Guru ✨
            </p>
            <p className="text-sm italic text-playmu-navy leading-relaxed px-4">
              &ldquo;Alhamdulillah, ananda <strong>{session.student_name}</strong> telah
              berjuang gigih menyelesaikan tantangan ini! Teruslah memancarkan kebaikan
              dan semangat belajar. Barakallahu fiik!&rdquo;
            </p>
            <p className="text-xs text-playmu-navy/50 font-medium">
              — Guru Kelasmu
            </p>
          </div>
        </Card>

        {/* ── Action Buttons ──────────────────────────── */}
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button
            variant="navy"
            size="lg"
            block
            onClick={() => router.push("/adventure")}
          >
            <ArrowLeft className="h-5 w-5" />
            Kembali ke Peta Petualangan
          </Button>
          <Button
            variant="outline"
            size="lg"
            block
            onClick={() => router.push("/")}
          >
            <Home className="h-5 w-5" />
            Selesaikan Sesi
          </Button>
        </div>

        {/* ── UX Policy: NO LEADERBOARD ───────────────── */}
        {/* PENEGASAN REGULASI UX:
            Tidak ada leaderboard publik / peringkat kelas.
            Sistem hanya berfokus pada perkembangan pribadi siswa
            agar tidak memicu stres komparatif. */}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Stat Box                                                           */
/* ------------------------------------------------------------------ */

function StatBox({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-playmu-cream/70 p-3 text-center space-y-1">
      <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-sm">
        {icon}
      </div>
      <p className="text-lg font-extrabold">{value}</p>
      <p className="text-[11px] font-semibold text-playmu-navy/60">{label}</p>
    </div>
  );
}
