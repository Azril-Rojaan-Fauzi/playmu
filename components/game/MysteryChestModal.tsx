"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Gift,
  PackageOpen,
  Sparkles,
  Award,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { useAudio } from "@/context/AudioContext";
import { playUnlockSound, playWrongSound } from "@/lib/sound";
import {
  submitChallengeAnswer,
  unlockStudentBadge,
} from "@/actions/student-actions";
import { saveLocalSubmissionIfLocal } from "@/lib/local-progress";
import type { Challenge, GateType, QuizOption } from "@/types/database";

export interface MysteryChestModalProps {
  challenge: Challenge;
  sessionId: string;
  moduleTitle: string;
  gate: GateType;
}

export function MysteryChestModal({
  challenge,
  sessionId,
  moduleTitle,
  gate,
}: MysteryChestModalProps) {
  const router = useRouter();
  const { sfxEnabled } = useAudio();

  const [isOpened, setIsOpened] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [badgeUnlocked, setBadgeUnlocked] = useState(false);

  const options = useMemo<QuizOption[]>(() => {
    return Array.isArray(challenge.options)
      ? (challenge.options as unknown as QuizOption[])
      : [];
  }, [challenge.options]);

  const handleOpenChest = () => {
    if (isOpened) return;
    setIsOpened(true);
    if (sfxEnabled) playUnlockSound();
    try {
      void confetti({
        particleCount: 70,
        spread: 75,
        origin: { y: 0.6 },
        colors: ["#E5C477", "#FFF7E8", "#A8BDA0", "#A9D6E5"],
      });
    } catch {
      // ignore
    }
  };

  const handleSelectAnswer = async (opt: QuizOption) => {
    if (solved) return;
    setSelectedId(opt.id);

    if (opt.is_correct) {
      if (sfxEnabled) playUnlockSound();
      setSolved(true);
      setFeedback(
        opt.explanation ||
          "Luar biasa! Kamu berhasil membuka rahasia Peti Misteri dan meraih poin ganda!"
      );

      // Hadiah poin ganda untuk Peti Misteri
      const bonusPoints = challenge.points_reward * 2;
      if (sessionId) {
        saveLocalSubmissionIfLocal(sessionId, {
          challenge_id: challenge.id,
          is_correct: true,
          attempt_count: 1,
          earned_points: bonusPoints,
          earned_xp: challenge.xp_reward,
        });
        void submitChallengeAnswer(
          sessionId,
          challenge.id,
          true,
          1,
          bonusPoints,
          challenge.xp_reward
        );

        const badgeKey =
          gate === "kemuhammadiyahan"
            ? "history_adventurer"
            : "knowledge_explorer";
        const badgeRes = await unlockStudentBadge(sessionId, badgeKey);
        if (badgeRes.success) setBadgeUnlocked(true);
      }
    } else {
      if (sfxEnabled) playWrongSound();
      setFeedback(
        opt.explanation ||
          "Belum tepat! Coba pilih jawaban rahasia lainnya agar hadiah peti bisa diklaim."
      );
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex items-center justify-between">
        <Link
          href="/adventure"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-playmu-navy/75 hover:text-playmu-navy"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Peta</span>
        </Link>
        <Badge variant="gold">
          <Gift className="mr-1 h-3.5 w-3.5" />
          Peti Misteri • Poin Ganda!
        </Badge>
      </div>

      <Card
        variant="white"
        className="border-2 border-playmu-gold/60 bg-gradient-to-b from-playmu-cream via-white to-playmu-cream/50 text-center shadow-lg"
      >
        <p className="text-xs font-bold text-playmu-navy/60">{moduleTitle}</p>

        {!isOpened ? (
          <div className="py-8 space-y-5">
            <button
              type="button"
              onClick={handleOpenChest}
              className="group mx-auto flex h-32 w-32 items-center justify-center rounded-3xl border-4 border-playmu-gold bg-gradient-to-br from-playmu-gold/30 to-playmu-gold-dark/20 shadow-xl transition-transform hover:scale-105 active:scale-95 animate-bounce cursor-pointer"
              aria-label="Buka Peti Misteri"
            >
              <Gift className="h-16 w-16 text-playmu-gold-dark drop-shadow-sm" />
            </button>

            <div className="space-y-1">
              <h1 className="text-2xl font-extrabold text-playmu-navy">
                Kamu Menemukan Peti Misteri!
              </h1>
              <p className="text-sm text-playmu-navy/75">
                Ketuk peti berkilau di atas untuk membuka kejutan hikmah &amp; tantangan berhadiah{" "}
                <strong className="text-playmu-gold-dark">
                  {challenge.points_reward * 2} Poin
                </strong>
                !
              </p>
            </div>

            <Button variant="gold" size="lg" onClick={handleOpenChest}>
              <Sparkles className="h-5 w-5" />
              <span>Buka Peti Sekarang</span>
            </Button>
          </div>
        ) : (
          <div className="space-y-5 text-left animate-in fade-in zoom-in-95 duration-300">
            <div className="flex flex-col items-center text-center pt-2">
              <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-playmu-gold text-playmu-navy-dark shadow-md">
                <PackageOpen className="h-9 w-9" />
              </div>
              <Badge variant="gold">Kejutan Terbuka!</Badge>
              <h2 className="mt-2 text-xl font-extrabold text-playmu-navy">
                {challenge.question}
              </h2>
            </div>

            {challenge.hint_text && (
              <div className="rounded-2xl border border-playmu-gold/40 bg-playmu-cream p-3.5 text-xs leading-relaxed text-playmu-navy/85">
                <strong className="text-playmu-gold-dark">
                  Kisah &amp; Hikmah:
                </strong>{" "}
                {challenge.hint_text}
              </div>
            )}

            <div className="space-y-2.5">
              {options.map((opt, idx) => {
                const isSelected = selectedId === opt.id;
                const isRight = solved && opt.is_correct;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={solved}
                    onClick={() => handleSelectAnswer(opt)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-2xl border-2 p-3.5 text-left text-sm font-semibold transition-all cursor-pointer",
                      isRight
                        ? "border-playmu-sage-dark bg-playmu-sage-soft text-playmu-navy"
                        : isSelected && !opt.is_correct
                          ? "border-amber-400 bg-amber-50 text-amber-900"
                          : "border-playmu-sky-light bg-white hover:border-playmu-gold hover:bg-playmu-cream/50"
                    )}
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-playmu-cream text-xs font-extrabold text-playmu-navy">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="flex-1">{opt.text}</span>
                    {isRight && (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-playmu-sage-dark" />
                    )}
                  </button>
                );
              })}
            </div>

            {feedback && (
              <div
                className={cn(
                  "rounded-2xl border p-4 space-y-3",
                  solved
                    ? "border-playmu-sage bg-playmu-sage-soft/60"
                    : "border-amber-200 bg-amber-50"
                )}
              >
                <p className="text-sm font-bold text-playmu-navy">
                  {feedback}
                </p>

                {badgeUnlocked && (
                  <div className="flex items-center gap-2 rounded-xl bg-white/90 px-3 py-2 text-xs font-extrabold text-playmu-gold-dark">
                    <Award className="h-4 w-4" />
                    <span>
                      Lencana Baru Terbuka:{" "}
                      {gate === "kemuhammadiyahan"
                        ? "History Adventurer"
                        : "Knowledge Explorer"}
                      !
                    </span>
                  </div>
                )}

                {solved && (
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <Button
                      variant="gold"
                      size="md"
                      block
                      onClick={() => router.push("/adventure")}
                    >
                      <span>Lanjut Petualangan</span>
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="md"
                      block
                      onClick={() =>
                        router.push(`/achievement/${sessionId}`)
                      }
                    >
                      Lihat Lencana
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
