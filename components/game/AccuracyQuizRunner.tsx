"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import confetti from "canvas-confetti";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Lightbulb,
  Lock,
  LockOpen,
  Sparkles,
  Volume2,
  VolumeX,
  Wand2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Modal } from "@/components/ui/Modal";
import { LanternIcon } from "@/components/decorations/LanternIcon";
import { MarkdownRenderer } from "@/components/module/MarkdownRenderer";
import { useAudio } from "@/context/AudioContext";
import { playUnlockSound, playWrongSound } from "@/lib/sound";
import { submitChallengeAnswer } from "@/actions/student-actions";
import { saveLocalSubmissionIfLocal } from "@/lib/local-progress";
import type { Challenge, QuizOption } from "@/types/database";

export interface AccuracyQuizRunnerProps {
  challenges: Challenge[];
  sessionId: string;
  moduleTitle: string;
  moduleContent: string;
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function AccuracyQuizRunner({
  challenges,
  sessionId,
  moduleTitle,
  moduleContent,
}: AccuracyQuizRunnerProps) {
  const router = useRouter();
  const { sfxEnabled, toggleSfx } = useAudio();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [attemptCount, setAttemptCount] = useState(0);
  const [isShaking, setIsShaking] = useState(false);
  const [unlockedState, setUnlockedState] = useState(false);
  const [eliminatedIds, setEliminatedIds] = useState<string[]>([]);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [totalScore, setTotalScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const currentChallenge = challenges[currentIndex];

  const options = useMemo<QuizOption[]>(() => {
    if (!currentChallenge) return [];
    const raw = Array.isArray(currentChallenge.options)
      ? (currentChallenge.options as unknown as QuizOption[])
      : [];
    // Acak ulang opsi saat shuffleSeed bertambah (setelah jawaban salah)
    return shuffleSeed === 0 ? raw : shuffleArray(raw);
  }, [currentChallenge, shuffleSeed]);

  const handleSelectOption = (option: QuizOption) => {
    if (unlockedState || !currentChallenge || eliminatedIds.includes(option.id)) {
      return;
    }

    const nextAttempt = attemptCount + 1;

    if (option.is_correct) {
      // Jawaban BENAR -> Gembok terbuka dengan gemerlap emas
      if (sfxEnabled) playUnlockSound();
      try {
        void confetti({
          particleCount: 45,
          spread: 60,
          origin: { y: 0.7 },
          colors: ["#E5C477", "#A8BDA0", "#A9D6E5"],
        });
      } catch {
        // Abaikan jika canvas-confetti tidak tersedia
      }

      setUnlockedState(true);
      setTotalScore((prev) => prev + currentChallenge.points_reward);
      setFeedbackMsg(
        option.explanation ||
          "MasyaAllah, tepat sekali! Gembok tantangan berhasil dibuka."
      );

      // Catat total percobaan (attempt_count) ke Supabase
      if (sessionId) {
        saveLocalSubmissionIfLocal(sessionId, {
          challenge_id: currentChallenge.id,
          is_correct: true,
          attempt_count: nextAttempt,
          earned_points: currentChallenge.points_reward,
          earned_xp: currentChallenge.xp_reward,
        });
        void submitChallengeAnswer(
          sessionId,
          currentChallenge.id,
          true,
          nextAttempt,
          currentChallenge.points_reward,
          currentChallenge.xp_reward
        );
      }
      return;
    }

    // Jawaban SALAH -> Tidak bisa lanjut, gembok tetap terkunci, aktifkan Anti-Stuck bertahap
    if (sfxEnabled) playWrongSound();
    setAttemptCount(nextAttempt);
    setIsShaking(true);
    setTimeout(() => setIsShaking(false), 450);

    // Acak kembali opsi jawaban untuk dijawab ulang
    setShuffleSeed((prev) => prev + 1);

    if (nextAttempt === 1) {
      setFeedbackMsg(
        "Jawabanmu belum tepat. Ayo baca soalnya lebih cermat!"
      );
    } else if (nextAttempt === 2) {
      setFeedbackMsg(
        "Jangan menyerah! Perhatikan Petunjuk Hikmah dari Kak Mu'alim di bawah ini."
      );
    } else {
      setFeedbackMsg(
        "Kamu hampir sampai! Gunakan Bantuan Petualang untuk menyaring jawaban."
      );
    }
  };

  const handleEliminateOneWrong = () => {
    const wrongRemaining = options.filter(
      (o) => !o.is_correct && !eliminatedIds.includes(o.id)
    );
    if (wrongRemaining.length > 0) {
      setEliminatedIds((prev) => [...prev, wrongRemaining[0].id]);
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex + 1 < challenges.length) {
      setCurrentIndex((prev) => prev + 1);
      setAttemptCount(0);
      setUnlockedState(false);
      setEliminatedIds([]);
      setShuffleSeed(0);
      setFeedbackMsg(null);
    } else {
      setIsFinished(true);
    }
  };

  if (isFinished) {
    return (
      <Card
        variant="white"
        className="mx-auto max-w-xl border-playmu-sage text-center shadow-md"
      >
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-playmu-sage-soft text-playmu-sage-dark">
          <Sparkles className="h-8 w-8" />
        </div>
        <Badge variant="sage">Mode Siapa Tepat Tuntas!</Badge>
        <h2 className="mt-3 text-2xl font-extrabold text-playmu-navy">
          Alhamdulillah, Semua Gembok Terbuka!
        </h2>
        <p className="mt-1 text-sm text-playmu-navy/75">{moduleTitle}</p>

        <div className="my-6 rounded-2xl bg-playmu-cream p-4">
          <p className="text-xs font-semibold text-playmu-navy/65">
            Total Poin Mastery Didapat
          </p>
          <p className="mt-1 text-3xl font-extrabold text-playmu-gold-dark">
            +{totalScore} Poin
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button
            variant="gold"
            size="lg"
            block
            onClick={() => router.push(`/achievement/${sessionId}`)}
          >
            <span>Lihat Halaman Pencapaian</span>
            <ArrowRight className="h-5 w-5" />
          </Button>
          <Link href="/adventure" className="w-full">
            <Button variant="outline" size="lg" block>
              Kembali ke Peta
            </Button>
          </Link>
        </div>
      </Card>
    );
  }

  if (!currentChallenge) return null;

  const progressPct = Math.round(
    ((currentIndex + (unlockedState ? 1 : 0)) / challenges.length) * 100
  );

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/adventure"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-playmu-navy/75 hover:text-playmu-navy"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Peta</span>
        </Link>

        <div className="flex items-center gap-2">
          <Badge variant="sage">
            {unlockedState ? (
              <LockOpen className="mr-1 h-3.5 w-3.5" />
            ) : (
              <Lock className="mr-1 h-3.5 w-3.5" />
            )}
            Siapa Tepat
          </Badge>
          <Badge variant="gold">+{totalScore} Poin</Badge>
          <button
            type="button"
            onClick={toggleSfx}
            className="rounded-lg p-2 text-playmu-navy/70 hover:bg-white cursor-pointer"
            aria-label={sfxEnabled ? "Matikan suara" : "Aktifkan suara"}
          >
            {sfxEnabled ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <Card variant="white" className="border-playmu-cream-dark p-4 space-y-2">
        <div className="flex items-center justify-between text-xs font-bold text-playmu-navy">
          <span>
            Tantangan {currentIndex + 1} dari {challenges.length}
          </span>
          <span className="text-playmu-navy/70">
            Percobaan: {attemptCount}x
          </span>
        </div>
        <ProgressBar value={progressPct} variant="sage" size="md" showLabel />
      </Card>

      {/* Main Question Card */}
      <Card
        variant="white"
        className={cn(
          "border-2 transition-all duration-200 shadow-md",
          isShaking && "animate-gentle-shake",
          unlockedState
            ? "border-playmu-gold bg-gradient-to-b from-playmu-cream to-white"
            : attemptCount > 0
              ? "border-amber-300"
              : "border-playmu-cream-dark"
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-bold text-playmu-navy/60">{moduleTitle}</p>
          <div
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold",
              unlockedState
                ? "bg-playmu-gold/30 text-playmu-gold-dark"
                : "bg-playmu-sky-light text-playmu-navy"
            )}
          >
            {unlockedState ? (
              <>
                <LockOpen className="h-3 w-3" />
                <span>Terbuka!</span>
              </>
            ) : (
              <>
                <Lock className="h-3 w-3" />
                <span>Terkunci</span>
              </>
            )}
          </div>
        </div>

        <h2 className="mt-2 text-lg font-extrabold leading-snug text-playmu-navy sm:text-xl">
          {currentChallenge.question}
        </h2>

        {/* Options */}
        <div className="mt-5 space-y-3">
          {options.map((opt, idx) => {
            const isEliminated = eliminatedIds.includes(opt.id);
            const showCorrect = unlockedState && opt.is_correct;

            return (
              <button
                key={opt.id}
                type="button"
                disabled={unlockedState || isEliminated}
                onClick={() => handleSelectOption(opt)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-2xl border-2 p-4 text-left text-sm font-semibold transition-all cursor-pointer disabled:cursor-default",
                  showCorrect
                    ? "border-playmu-sage-dark bg-playmu-sage-soft text-playmu-navy shadow-sm"
                    : isEliminated
                      ? "border-slate-200 bg-slate-100 text-slate-400 line-through opacity-55"
                      : "border-playmu-sky-light bg-playmu-cream/30 text-playmu-navy hover:border-playmu-navy hover:bg-playmu-sky-light/40 active:scale-[0.99]"
                )}
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-xs font-extrabold text-playmu-navy shadow-sm">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="flex-1">{opt.text}</span>
                {showCorrect && (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-playmu-sage-dark" />
                )}
              </button>
            );
          })}
        </div>

        {/* Feedback & Anti-Stuck Panels */}
        {feedbackMsg && (
          <div
            className={cn(
              "mt-5 rounded-2xl border p-4 space-y-3",
              unlockedState
                ? "border-playmu-sage bg-playmu-sage-soft/50"
                : "border-amber-200 bg-amber-50/70"
            )}
          >
            <p
              className={cn(
                "text-sm font-bold",
                unlockedState ? "text-playmu-sage-dark" : "text-amber-900"
              )}
            >
              {feedbackMsg}
            </p>

            {/* Percobaan 2+ Salah: Maskot Pembawa Lentera + Petunjuk Hikmah + Rangkuman Materi */}
            {!unlockedState && attemptCount >= 2 && (
              <div className="rounded-xl border border-playmu-gold/50 bg-white p-3.5 space-y-2.5">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-playmu-navy text-playmu-gold">
                    <LanternIcon size={26} />
                  </div>
                  <div className="flex-1">
                    <p className="flex items-center gap-1 text-xs font-extrabold text-playmu-gold-dark">
                      <Lightbulb className="h-3.5 w-3.5" />
                      Petunjuk Hikmah
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-playmu-navy/85">
                      {currentChallenge.hint_text ||
                        "Ingat kembali inti materi pada bab ini, lalu pilih jawaban yang paling sesuai dengan nilai Islam."}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="sky"
                    size="sm"
                    onClick={() => setSummaryOpen(true)}
                  >
                    <BookOpen className="h-4 w-4" />
                    <span>Buka Rangkuman Materi</span>
                  </Button>

                  {/* Percobaan 3+ Salah: Bantuan Petualang eliminasi 1 opsi salah */}
                  {attemptCount >= 3 && (
                    <Button
                      type="button"
                      variant="gold"
                      size="sm"
                      onClick={handleEliminateOneWrong}
                      disabled={
                        options.filter(
                          (o) => !o.is_correct && !eliminatedIds.includes(o.id)
                        ).length === 0
                      }
                    >
                      <Wand2 className="h-4 w-4" />
                      <span>Bantuan Petualang (Eliminasi 1 Salah)</span>
                    </Button>
                  )}
                </div>
              </div>
            )}

            {/* Tombol Lanjut hanya muncul jika sudah BENAR */}
            {unlockedState && (
              <Button
                variant="gold"
                size="lg"
                block
                onClick={handleNextQuestion}
              >
                <span>
                  {currentIndex + 1 < challenges.length
                    ? "Lanjut ke Tantangan Berikutnya"
                    : "Selesaikan & Lihat Pencapaian"}
                </span>
                <ArrowRight className="h-5 w-5" />
              </Button>
            )}
          </div>
        )}
      </Card>

      {/* Pop-up Mini Rangkuman Materi */}
      <Modal
        open={summaryOpen}
        onClose={() => setSummaryOpen(false)}
        title={`Rangkuman: ${moduleTitle}`}
        maxWidth="max-w-2xl"
      >
        <div className="max-h-[65vh] overflow-y-auto pr-1">
          <MarkdownRenderer content={moduleContent} />
        </div>
        <div className="mt-4 flex justify-end">
          <Button variant="navy" size="sm" onClick={() => setSummaryOpen(false)}>
            Tutup &amp; Coba Jawab Lagi
          </Button>
        </div>
      </Modal>
    </div>
  );
}
