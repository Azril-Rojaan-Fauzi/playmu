"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Sparkles,
  Volume2,
  VolumeX,
  XCircle,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useAudio } from "@/context/AudioContext";
import { playCorrectSound, playWrongSound } from "@/lib/sound";
import { submitChallengeAnswer } from "@/actions/student-actions";
import { saveLocalSubmissionIfLocal } from "@/lib/local-progress";
import type { Challenge, QuizOption } from "@/types/database";

const QUESTION_SECONDS = 25;

export interface SpeedQuizRunnerProps {
  challenges: Challenge[];
  sessionId: string;
  moduleTitle: string;
}

interface AnswerFeedback {
  selectedId: string | null;
  isCorrect: boolean;
  earnedPoints: number;
  explanation?: string;
}

export function SpeedQuizRunner({
  challenges,
  sessionId,
  moduleTitle,
}: SpeedQuizRunnerProps) {
  const router = useRouter();
  const { sfxEnabled, toggleSfx } = useAudio();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(QUESTION_SECONDS);
  const [feedback, setFeedback] = useState<AnswerFeedback | null>(null);
  const [sessionScore, setSessionScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const currentChallenge = challenges[currentIndex];

  const options = useMemo<QuizOption[]>(() => {
    if (!currentChallenge) return [];
    const raw = currentChallenge.options;
    return Array.isArray(raw) ? (raw as unknown as QuizOption[]) : [];
  }, [currentChallenge]);

  const advanceNext = useCallback(() => {
    if (currentIndex + 1 < challenges.length) {
      setCurrentIndex((prev) => prev + 1);
      setTimeLeft(QUESTION_SECONDS);
      setFeedback(null);
    } else {
      setIsFinished(true);
    }
  }, [currentIndex, challenges.length]);

  // Countdown timer per soal
  useEffect(() => {
    if (isFinished || feedback !== null || !currentChallenge) return;

    if (timeLeft <= 0) {
      // Waktu habis -> anggap salah (0 poin) dan tetap bisa lanjut
      if (sfxEnabled) playWrongSound();
      setFeedback({
        selectedId: null,
        isCorrect: false,
        earnedPoints: 0,
        explanation: "Waktu habis! Ayo lanjut ke soal berikutnya.",
      });

      // Sinkronisasi optimistik ke Supabase di latar belakang
      if (sessionId) {
        saveLocalSubmissionIfLocal(sessionId, {
          challenge_id: currentChallenge.id,
          is_correct: false,
          attempt_count: 1,
          earned_points: 0,
          earned_xp: 0,
        });
        void submitChallengeAnswer(
          sessionId,
          currentChallenge.id,
          false,
          1,
          0,
          0
        );
      }
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, isFinished, feedback, currentChallenge, sessionId, sfxEnabled]);

  const handleSelectOption = (option: QuizOption) => {
    if (feedback !== null || !currentChallenge) return;

    const isCorrect = Boolean(option.is_correct);
    const speedBonus = isCorrect ? Math.round(timeLeft / 2) : 0;
    const earnedPoints = isCorrect
      ? currentChallenge.points_reward + speedBonus
      : 0;
    const earnedXp = isCorrect ? currentChallenge.xp_reward : 0;

    if (sfxEnabled) {
      if (isCorrect) playCorrectSound();
      else playWrongSound();
    }

    if (isCorrect) {
      setSessionScore((prev) => prev + earnedPoints);
      setCorrectCount((prev) => prev + 1);
    }

    setFeedback({
      selectedId: option.id,
      isCorrect,
      earnedPoints,
      explanation: option.explanation,
    });

    // Optimistic sync ke Supabase tanpa menahan transisi UI
    if (sessionId) {
      saveLocalSubmissionIfLocal(sessionId, {
        challenge_id: currentChallenge.id,
        is_correct: isCorrect,
        attempt_count: 1,
        earned_points: earnedPoints,
        earned_xp: earnedXp,
      });
      void submitChallengeAnswer(
        sessionId,
        currentChallenge.id,
        isCorrect,
        1,
        earnedPoints,
        earnedXp
      );
    }

    // Jika benar, lanjut otomatis sangat cepat; jika salah, siswa tetap bisa klik lanjut seketika
    if (isCorrect) {
      setTimeout(() => {
        advanceNext();
      }, 950);
    }
  };

  if (isFinished) {
    return (
      <Card
        variant="white"
        className="mx-auto max-w-xl border-playmu-gold/50 text-center shadow-md"
      >
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-playmu-gold/25 text-playmu-gold-dark">
          <Sparkles className="h-8 w-8" />
        </div>
        <Badge variant="gold">Mode Siapa Cepat Selesai!</Badge>
        <h2 className="mt-3 text-2xl font-extrabold text-playmu-navy">
          Hebat! Tantangan Tuntas
        </h2>
        <p className="mt-1 text-sm text-playmu-navy/75">{moduleTitle}</p>

        <div className="my-6 grid grid-cols-2 gap-4 rounded-2xl bg-playmu-cream p-4">
          <div>
            <p className="text-xs font-semibold text-playmu-navy/65">
              Total Poin Sesi
            </p>
            <p className="mt-1 text-2xl font-extrabold text-playmu-gold-dark">
              +{sessionScore}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-playmu-navy/65">
              Jawaban Tepat
            </p>
            <p className="mt-1 text-2xl font-extrabold text-playmu-sage-dark">
              {correctCount}/{challenges.length}
            </p>
          </div>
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

  if (!currentChallenge) {
    return null;
  }

  const timerPct = Math.round((timeLeft / QUESTION_SECONDS) * 100);
  const quizProgressPct = Math.round(
    ((currentIndex + 1) / challenges.length) * 100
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
          <Badge variant="sky">
            <Zap className="mr-1 h-3.5 w-3.5" />
            Siapa Cepat
          </Badge>
          <Badge variant="gold">+{sessionScore} Poin</Badge>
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

      {/* Progress & Timer */}
      <Card variant="white" className="border-playmu-cream-dark p-4 space-y-3">
        <div className="flex items-center justify-between text-xs font-bold text-playmu-navy">
          <span>
            Soal {currentIndex + 1} dari {challenges.length}
          </span>
          <span
            className={cn(
              "inline-flex items-center gap-1 font-extrabold",
              timeLeft <= 7 ? "text-red-600 animate-pulse" : "text-playmu-navy"
            )}
          >
            <Clock className="h-3.5 w-3.5" />
            {timeLeft} detik
          </span>
        </div>

        {/* Countdown bar */}
        <ProgressBar
          value={timerPct}
          variant={timeLeft <= 7 ? "gold" : "sky"}
          size="sm"
        />

        {/* Overall quiz progress */}
        <div className="flex items-center gap-2 text-[11px] text-playmu-navy/60">
          <span>Progres Kuis</span>
          <ProgressBar
            value={quizProgressPct}
            variant="sage"
            size="sm"
            className="flex-1"
          />
        </div>
      </Card>

      {/* Question Card */}
      <Card
        variant="white"
        className={cn(
          "border-2 transition-colors duration-200 shadow-md",
          feedback?.isCorrect
            ? "border-playmu-sage bg-playmu-sage-soft/40"
            : feedback && !feedback.isCorrect
              ? "border-red-300 bg-red-50/40"
              : "border-playmu-cream-dark"
        )}
      >
        <p className="text-xs font-bold text-playmu-navy/60">{moduleTitle}</p>
        <h2 className="mt-2 text-lg font-extrabold leading-snug text-playmu-navy sm:text-xl">
          {currentChallenge.question}
        </h2>

        {/* Options */}
        <div className="mt-5 space-y-3">
          {options.map((opt, idx) => {
            const isSelected = feedback?.selectedId === opt.id;
            const showCorrect = feedback !== null && opt.is_correct;
            const showWrong =
              feedback !== null && isSelected && !opt.is_correct;

            return (
              <button
                key={opt.id}
                type="button"
                disabled={feedback !== null}
                onClick={() => handleSelectOption(opt)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-2xl border-2 p-4 text-left text-sm font-semibold transition-all cursor-pointer disabled:cursor-default",
                  showCorrect
                    ? "border-playmu-sage-dark bg-playmu-sage-soft text-playmu-navy"
                    : showWrong
                      ? "border-red-400 bg-red-50 text-red-900"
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
                {showWrong && (
                  <XCircle className="h-5 w-5 shrink-0 text-red-500" />
                )}
              </button>
            );
          })}
        </div>

        {/* Feedback Banner */}
        {feedback && (
          <div className="mt-5 space-y-3 rounded-2xl border border-playmu-navy/10 bg-white/90 p-4">
            <div className="flex items-center justify-between gap-2">
              <span
                className={cn(
                  "text-sm font-extrabold",
                  feedback.isCorrect ? "text-playmu-sage-dark" : "text-red-600"
                )}
              >
                {feedback.isCorrect
                  ? `Tepat Sekali! +${feedback.earnedPoints} Poin`
                  : "Belum Tepat — Terus Melaju!"}
              </span>
            </div>
            {feedback.explanation && (
              <p className="text-xs leading-relaxed text-playmu-navy/80">
                {feedback.explanation}
              </p>
            )}
            {!feedback.isCorrect && (
              <Button variant="navy" size="md" block onClick={advanceNext}>
                <span>Lanjut Soal Berikutnya</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
