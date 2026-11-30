"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  HeartHandshake,
  ScrollText,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { useAudio } from "@/context/AudioContext";
import { playCorrectSound, playWrongSound } from "@/lib/sound";
import {
  submitChallengeAnswer,
  unlockStudentBadge,
} from "@/actions/student-actions";
import { saveLocalSubmissionIfLocal } from "@/lib/local-progress";
import type { Challenge, GateType, QuizOption } from "@/types/database";

export interface CaseCardModalProps {
  challenge: Challenge;
  sessionId: string;
  moduleTitle: string;
  gate: GateType;
}

export function CaseCardModal({
  challenge,
  sessionId,
  moduleTitle,
  gate,
}: CaseCardModalProps) {
  const router = useRouter();
  const { sfxEnabled } = useAudio();

  const [selectedOption, setSelectedOption] = useState<QuizOption | null>(null);
  const [completed, setCompleted] = useState(false);
  const [badgeKeyGranted, setBadgeKeyGranted] = useState<string | null>(null);

  const options = useMemo<QuizOption[]>(() => {
    return Array.isArray(challenge.options)
      ? (challenge.options as unknown as QuizOption[])
      : [];
  }, [challenge.options]);

  const handleChooseDecision = async (opt: QuizOption) => {
    setSelectedOption(opt);

    if (opt.is_correct) {
      if (sfxEnabled) playCorrectSound();
      setCompleted(true);

      if (sessionId) {
        saveLocalSubmissionIfLocal(sessionId, {
          challenge_id: challenge.id,
          is_correct: true,
          attempt_count: 1,
          earned_points: challenge.points_reward,
          earned_xp: challenge.xp_reward,
        });
        void submitChallengeAnswer(
          sessionId,
          challenge.id,
          true,
          1,
          challenge.points_reward,
          challenge.xp_reward
        );

        const badgeToGrant =
          gate === "al_islam" ? "islamic_character" : "critical_thinker";
        const res = await unlockStudentBadge(sessionId, badgeToGrant);
        if (res.success) {
          setBadgeKeyGranted(badgeToGrant);
        }
      }
    } else {
      if (sfxEnabled) playWrongSound();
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

        <Badge variant="sage">
          <ScrollText className="mr-1 h-3.5 w-3.5" />
          Kartu Kasus Reflektif
        </Badge>
      </div>

      <Card
        variant="white"
        className="border-2 border-playmu-sage bg-gradient-to-b from-playmu-sage-soft/40 via-white to-playmu-cream/40 shadow-md"
      >
        <div className="flex items-start gap-3.5 border-b border-playmu-navy/10 pb-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-playmu-sage-dark text-white shadow-sm">
            <HeartHandshake className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-playmu-sage-dark">
              {moduleTitle}
            </p>
            <h1 className="mt-0.5 text-lg font-extrabold text-playmu-navy sm:text-xl">
              Dilema Akhlak &amp; Nalar Kritis
            </h1>
          </div>
        </div>

        {/* Skenario Kasus */}
        <div className="mt-4 rounded-2xl border border-playmu-sky/40 bg-playmu-cream p-4 sm:p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-playmu-navy/60">
            Situasi Kasus
          </p>
          <p className="mt-2 text-base font-bold leading-relaxed text-playmu-navy">
            {challenge.question}
          </p>
          {challenge.hint_text && (
            <p className="mt-2 text-xs italic text-playmu-navy/75">
              Refleksi: {challenge.hint_text}
            </p>
          )}
        </div>

        {/* Pilihan Keputusan */}
        <div className="mt-5 space-y-3">
          <p className="text-xs font-bold text-playmu-navy/70">
            Sikap atau keputusan mana yang paling mencerminkan akhlak mulia?
          </p>

          {options.map((opt, idx) => {
            const isSelected = selectedOption?.id === opt.id;
            const showGood = completed && opt.is_correct;
            const showNeedsReflect = isSelected && !opt.is_correct;

            return (
              <button
                key={opt.id}
                type="button"
                disabled={completed}
                onClick={() => handleChooseDecision(opt)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-2xl border-2 p-4 text-left text-sm font-semibold transition-all cursor-pointer",
                  showGood
                    ? "border-playmu-sage-dark bg-playmu-sage-soft text-playmu-navy"
                    : showNeedsReflect
                      ? "border-amber-400 bg-amber-50 text-amber-900"
                      : "border-playmu-sky-light bg-white hover:border-playmu-sage-dark hover:bg-playmu-sage-soft/30"
                )}
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-playmu-cream text-xs font-extrabold text-playmu-navy">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="flex-1">{opt.text}</span>
                {showGood && (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-playmu-sage-dark" />
                )}
              </button>
            );
          })}
        </div>

        {/* Umpan Balik Kualitatif */}
        {selectedOption && (
          <div
            className={cn(
              "mt-5 rounded-2xl border p-4 space-y-3",
              selectedOption.is_correct
                ? "border-playmu-sage bg-playmu-sage-soft/50"
                : "border-amber-200 bg-amber-50"
            )}
          >
            <div className="flex items-center gap-2">
              <Sparkles
                className={cn(
                  "h-4 w-4",
                  selectedOption.is_correct
                    ? "text-playmu-sage-dark"
                    : "text-amber-600"
                )}
              />
              <span className="text-sm font-extrabold text-playmu-navy">
                {selectedOption.is_correct
                  ? "Keputusan Bijak & Berakhlak!"
                  : "Mari Renungkan Dampaknya"}
              </span>
            </div>

            <p className="text-sm leading-relaxed text-playmu-navy/85">
              {selectedOption.explanation ||
                (selectedOption.is_correct
                  ? "Pilihanmu mencerminkan karakter pelajar Muslim berkemajuan yang mengutamakan kejujuran dan empati."
                  : "Keputusan ini kurang mencerminkan nilai kebaikan Islam. Coba pilih sikap yang lebih bijaksana.")}
            </p>

            {badgeKeyGranted && (
              <div className="flex items-center gap-2 rounded-xl bg-white/90 px-3 py-2 text-xs font-extrabold text-playmu-gold-dark">
                <Award className="h-4 w-4" />
                <span>
                  Lencana Kehormatan Terbuka:{" "}
                  {badgeKeyGranted === "islamic_character"
                    ? "Islamic Character"
                    : "Critical Thinker"}
                  !
                </span>
              </div>
            )}

            {completed && (
              <div className="flex flex-col gap-2 pt-1 sm:flex-row">
                <Button
                  variant="gold"
                  size="md"
                  block
                  onClick={() => router.push("/adventure")}
                >
                  <span>Kembali ke Peta</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="md"
                  block
                  onClick={() => router.push(`/achievement/${sessionId}`)}
                >
                  Lihat Lencana Saya
                </Button>
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
