"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  Clock,
  Gamepad2,
  Heart,
  KeyRound,
  Palette,
  Target,
  Trophy,
  Zap,
} from "lucide-react";
import { StudentHeader } from "@/components/layout/StudentHeader";
import { MuslimAvatar } from "@/components/avatar/MuslimAvatar";
import { loadAvatarConfig, saveAvatarConfig } from "@/lib/avatar-storage";
import { DEFAULT_AVATAR_CONFIG, type MuslimAvatarConfig } from "@/types/avatar";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ArabesquePattern } from "@/components/decorations/ArabesquePattern";
import type { AdventureDashboardData } from "@/actions/adventure-actions";

const LinkClassModal = dynamic(
  () => import("@/components/adventure/LinkClassModal").then((m) => m.LinkClassModal),
  { ssr: false }
);
const AvatarCustomizerModal = dynamic(
  () => import("@/components/avatar/AvatarCustomizerModal").then((m) => m.AvatarCustomizerModal),
  { ssr: false }
);

interface AdventureMapProps {
  data: AdventureDashboardData;
}

export function AdventureMap({ data }: AdventureMapProps) {
  const {
    session,
    teacherQuizAttempts,
    preferredGrade,
    preferredGate,
    isLocalMode,
  } = data;

  const displayPoints = useMemo(() => {
    const quizPoints = teacherQuizAttempts.reduce(
      (acc, a) => acc + (a.score || 0),
      0
    );
    if (!isLocalMode) return session.total_points + quizPoints;
    return quizPoints;
  }, [isLocalMode, session.total_points, teacherQuizAttempts]);

  const displayXp = useMemo(() => {
    if (!isLocalMode) return session.total_xp;
    return teacherQuizAttempts.reduce((acc, a) => acc + (a.score || 0), 0);
  }, [isLocalMode, session.total_xp, teacherQuizAttempts]);

  const displayLevel = useMemo(() => {
    if (!isLocalMode) return session.current_level;
    return Math.floor(displayXp / 100) + 1;
  }, [isLocalMode, session.current_level, displayXp]);

  const selectedGrade = preferredGrade;
  const activeGate = preferredGate;
  const [linkClassOpen, setLinkClassOpen] = useState(false);
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);
  const [avatarConfig, setAvatarConfig] = useState<MuslimAvatarConfig>(
    DEFAULT_AVATAR_CONFIG
  );

  useEffect(() => {
    setAvatarConfig(loadAvatarConfig(session.id));
  }, [session.id]);

  const handleSaveAvatar = (nextConfig: MuslimAvatarConfig) => {
    setAvatarConfig(nextConfig);
    saveAvatarConfig(nextConfig, session.id);
  };

  return (
    <div className="relative min-h-screen bg-playmu-cream pb-24 text-playmu-navy">
      <ArabesquePattern className="fixed inset-0 h-full w-full text-playmu-navy opacity-15" />

      {/* Header Petualang */}
      <StudentHeader
        studentName={session.student_name}
        gradeLevel={session.classes?.grade_level ?? selectedGrade}
        totalXp={displayXp}
        totalPoints={displayPoints}
        currentLevel={displayLevel}
      />

      <main className="relative z-10 mx-auto max-w-6xl space-y-6 px-4 pt-6 sm:px-6">
        {/* Banner Status Petualang & Avatar */}
        <Card variant="white" className="border-playmu-cream-dark shadow-sm">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="gold" dot>
                  Level {displayLevel}
                </Badge>
                {session.classes ? (
                  <Badge variant="sage">
                    {session.classes.name} ({session.classes.access_code})
                  </Badge>
                ) : (
                  <Badge variant="sky">Mode Siswa Mandiri</Badge>
                )}
              </div>
              <h1 className="text-2xl font-extrabold text-playmu-navy sm:text-3xl">
                Dashboard Quiz Siswa
              </h1>
              <p className="text-sm text-playmu-navy/75">
                Masukkan kode quiz dari gurumu untuk mulai bertualang dan lihat riwayat quiz yang sudah kamu ikuti.
              </p>

              {/* Tombol Aksi Cepat Siswa: Kode Quiz */}
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <Button
                  variant={session.classes ? "outline" : "gold"}
                  size="sm"
                  onClick={() => setLinkClassOpen(true)}
                >
                  <KeyRound className="h-4 w-4" />
                  <span>Masukkan Kode Quiz</span>
                </Button>
              </div>
            </div>

            {/* Panel Kanan: Custom Avatar Muslim Siswa */}
            <div className="flex items-center gap-4 rounded-2xl border border-playmu-cream-dark bg-playmu-cream/45 p-3.5 sm:min-w-[260px]">
              <MuslimAvatar config={avatarConfig} size="lg" />
              <div className="flex flex-1 flex-col items-start gap-2 min-w-0">
                <div className="w-full min-w-0">
                  <p className="truncate text-xs font-extrabold text-playmu-navy">
                    {session.student_name}
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-playmu-gold-dark">
                    <Trophy className="h-3.5 w-3.5" />
                    {displayPoints} Poin
                  </span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setAvatarModalOpen(true)}
                >
                  <Palette className="h-3.5 w-3.5" />
                  <span>Ganti Avatar</span>
                </Button>
              </div>
            </div>
          </div>
        </Card>

        {/* Daftar Quiz dari Guru yang Sudah Diikuti Siswa */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-playmu-navy sm:text-xl">
                <Gamepad2 className="h-5 w-5 text-playmu-gold-dark" />
                <span>Quiz yang Diikuti</span>
                <Badge variant="gold">{teacherQuizAttempts.length} Quiz</Badge>
              </h2>
              <p className="text-xs text-playmu-navy/70">
                Riwayat quiz dari guru yang sudah kamu kerjakan
              </p>
            </div>
          </div>

          {teacherQuizAttempts.length === 0 ? (
            <Card
              variant="white"
              className="border-2 border-dashed border-playmu-navy/20 bg-white/80 text-center"
            >
              <div className="mx-auto max-w-md space-y-3 py-4">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-playmu-sky-light text-playmu-navy">
                  <KeyRound className="h-6 w-6" />
                </div>
                <p className="text-sm font-bold text-playmu-navy">
                  Belum ada quiz yang diikuti
                </p>
                <p className="text-xs text-playmu-navy/65">
                  Masukkan kode quiz dari gurumu untuk mulai mengerjakan quiz dan melihat hasilnya di sini.
                </p>
                <Button
                  variant="gold"
                  size="sm"
                  onClick={() => setLinkClassOpen(true)}
                >
                  <KeyRound className="h-4 w-4" />
                  <span>Masukkan Kode Quiz</span>
                </Button>
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {teacherQuizAttempts.map((attempt) => {
                const quizInfo = attempt.quiz;
                const accuracy =
                  attempt.total_questions > 0
                    ? Math.round(
                        (attempt.correct_count / attempt.total_questions) * 100
                      )
                    : 0;
                const isCepat = quizInfo?.game_mode === "siapa_cepat";
                const gate = quizInfo?.gate ?? activeGate;
                const gradeLevel = quizInfo?.grade_level ?? selectedGrade;

                return (
                  <Card
                    key={attempt.id}
                    variant="white"
                    className="flex flex-col justify-between border-playmu-cream-dark shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge
                            variant={gate === "al_islam" ? "sky" : "sage"}
                          >
                            {gate === "al_islam"
                              ? "Al-Islam"
                              : "Kemuhammadiyahan"}
                          </Badge>
                          <Badge variant="navy">
                            Kelas {gradeLevel}
                          </Badge>
                        </div>
                        <Badge variant={isCepat ? "gold" : "sage"}>
                          {isCepat ? (
                            <span className="inline-flex items-center gap-1">
                              <Zap className="h-3 w-3" />
                              Siapa Cepat
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1">
                              <Target className="h-3 w-3" />
                              Siapa Tepat
                            </span>
                          )}
                        </Badge>
                      </div>

                      <div>
                        <h3 className="text-base font-extrabold text-playmu-navy line-clamp-2">
                          {quizInfo?.title ?? "Quiz PlayMu"}
                        </h3>
                        {quizInfo?.access_code && (
                          <p className="mt-0.5 font-mono text-[11px] font-bold text-playmu-navy/55">
                            Kode: {quizInfo.access_code}
                          </p>
                        )}
                      </div>

                      <div className="grid grid-cols-3 gap-2 rounded-xl border border-playmu-cream-dark bg-playmu-cream/50 p-2.5 text-center">
                        <div>
                          <p className="text-[10px] font-bold uppercase text-playmu-navy/55">
                            Skor
                          </p>
                          <p className="text-sm font-extrabold text-playmu-gold-dark">
                            {attempt.score}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase text-playmu-navy/55">
                            Benar
                          </p>
                          <p className="text-sm font-extrabold text-playmu-sage-dark">
                            {attempt.correct_count}/{attempt.total_questions} ({accuracy}%)
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase text-playmu-navy/55">
                            Durasi
                          </p>
                          <p className="text-sm font-extrabold text-playmu-navy">
                            {(attempt.duration_seconds / 60).toFixed(2)} mnt
                          </p>
                        </div>
                      </div>

                      {quizInfo?.motivation_message && (
                        <div className="rounded-xl border border-playmu-gold/30 bg-playmu-gold/10 px-3 py-2 text-xs text-playmu-navy/85">
                          <span className="inline-flex items-center gap-1 font-bold text-playmu-gold-dark">
                            <Heart className="h-3 w-3" />
                            Pesan Guru:
                          </span>{" "}
                          &ldquo;{quizInfo.motivation_message}&rdquo;
                        </div>
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-playmu-cream-dark pt-3">
                      <span
                        suppressHydrationWarning
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-playmu-navy/55"
                      >
                        <Clock className="h-3 w-3" />
                        {new Date(attempt.completed_at).toLocaleDateString(
                          "id-ID",
                          {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                            timeZone: "Asia/Jakarta",
                          }
                        )}
                      </span>
                      <Link
                        href={`/adventure/quiz/${attempt.quiz_id}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-playmu-navy px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-playmu-navy-dark"
                      >
                        <span>Lihat Detail Soal →</span>
                      </Link>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* Modals Dashboard Siswa */}
      <LinkClassModal
        open={linkClassOpen}
        onClose={() => setLinkClassOpen(false)}
        sessionId={session.id}
        studentName={session.student_name}
        currentGrade={selectedGrade}
        currentGate={activeGate}
        linkedClassName={session.classes?.name}
      />

      <AvatarCustomizerModal
        open={avatarModalOpen}
        onClose={() => setAvatarModalOpen(false)}
        config={avatarConfig}
        onSave={handleSaveAvatar}
      />
    </div>
  );
}
