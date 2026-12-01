"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Flame, Flag, Lock, Sparkles, XCircle } from "lucide-react";
import { MuslimAvatar } from "@/components/avatar/MuslimAvatar";
import { IslamicCrescent } from "@/components/decorations/IslamicCrescent";
import { SunIcon } from "@/components/decorations/SunIcon";
import { loadAvatarConfig } from "@/lib/avatar-storage";
import { DEFAULT_AVATAR_CONFIG, type MuslimAvatarConfig } from "@/types/avatar";
import { cn } from "@/lib/utils";
import type { GateType } from "@/types/database";
import type { QuizAttemptAnswer } from "@/types/quiz";

interface IslamicJourneyPathProps {
  gate: GateType;
  totalSteps: number;
  currentIndex: number;
  answers: QuizAttemptAnswer[];
  streak: number;
  isStepAnswered: boolean;
}

export function IslamicJourneyPath({
  gate,
  totalSteps,
  currentIndex,
  answers,
  streak,
  isStepAnswered,
}: IslamicJourneyPathProps) {
  const isAlIslam = gate === "al_islam";
  const activeNodeRef = useRef<HTMLDivElement | null>(null);
  const midpointIndex = totalSteps >= 4 ? Math.floor(totalSteps / 2) - 1 : -1;
  const [avatarConfig, setAvatarConfig] = useState<MuslimAvatarConfig>(
    DEFAULT_AVATAR_CONFIG
  );

  useEffect(() => {
    setAvatarConfig(loadAvatarConfig());
  }, []);

  useEffect(() => {
    if (activeNodeRef.current) {
      activeNodeRef.current.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "center",
      });
    }
  }, [currentIndex]);

  const completedCount = answers.length;
  const progressPercent =
    totalSteps > 0 ? Math.round((completedCount / totalSteps) * 100) : 0;

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-3xl border-2 p-4 shadow-sm",
        isAlIslam
          ? "border-playmu-sky bg-gradient-to-br from-playmu-sky-light/55 via-white to-playmu-cream"
          : "border-playmu-sage bg-gradient-to-br from-playmu-sage-soft/55 via-white to-playmu-cream"
      )}
    >
      {/* Header Jalur Perjalanan */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
        <div className="flex items-center gap-2.5">
          <div
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl shadow-xs",
              isAlIslam ? "bg-playmu-navy" : "bg-playmu-sage-dark"
            )}
          >
            {isAlIslam ? (
              <IslamicCrescent size={20} className="text-playmu-gold" />
            ) : (
              <SunIcon size={22} className="text-playmu-gold" />
            )}
          </div>
          <div>
            <p className="text-xs font-extrabold text-playmu-navy">
              {isAlIslam
                ? "Perjalanan Menuju Cahaya Ilmu"
                : "Jejak Mentari Berkemajuan"}
            </p>
            <p className="text-[11px] font-medium text-playmu-navy/65">
              Pos {Math.min(currentIndex + 1, totalSteps)} dari {totalSteps} •{" "}
              {progressPercent}% ditempuh
            </p>
          </div>
        </div>

        {streak >= 2 ? (
          <div className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-100 px-2.5 py-1 text-[11px] font-extrabold text-amber-800 animate-bounce">
            <Flame className="h-3.5 w-3.5 text-amber-600" />
            <span>{streak}x Beruntun! MasyaAllah</span>
          </div>
        ) : (
          <div className="inline-flex items-center gap-1 rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-bold text-playmu-navy/70 border border-playmu-cream-dark">
            <Sparkles className="h-3 w-3 text-playmu-gold-dark" />
            <span>Ikuti jejak lentera</span>
          </div>
        )}
      </div>

      {/* Winding Stepping-Stones Trail */}
      <div className="relative overflow-x-auto pb-2 pt-5">
        <div className="mx-auto flex min-w-max items-center justify-center px-3">
          {Array.from({ length: totalSteps }).map((_, idx) => {
            const ans = answers[idx];
            const isCompleted = idx < answers.length;
            const isCurrent =
              idx === currentIndex && !isCompleted;
            const isJustAnsweredCurrent =
              idx === currentIndex && isStepAnswered && isCompleted;
            const isActive = isCurrent || isJustAnsweredCurrent;
            const isMidpoint = idx === midpointIndex;

            // Wave offset ala Duolingo path (atas - tengah - bawah - tengah)
            const waveMod = idx % 4;
            const waveClass =
              waveMod === 1
                ? "-translate-y-2.5"
                : waveMod === 3
                  ? "translate-y-2.5"
                  : "translate-y-0";

            return (
              <div key={idx} className="flex items-center">
                <div
                  ref={isActive ? activeNodeRef : undefined}
                  className={cn(
                    "relative flex flex-col items-center transition-transform duration-300",
                    waveClass
                  )}
                >
                  {/* Floating Student Avatar above active stone */}
                  {isActive && (
                    <div className="absolute -top-8 z-20 flex flex-col items-center animate-bounce">
                      <MuslimAvatar
                        config={avatarConfig}
                        size="xs"
                        className="h-8 w-8 border-playmu-gold-dark shadow-md"
                      />
                    </div>
                  )}

                  {/* Midpoint badge */}
                  {isMidpoint && !isActive && !isCompleted && (
                    <span className="absolute -top-5 whitespace-nowrap rounded-full bg-playmu-gold/25 px-1.5 py-0.5 text-[9px] font-extrabold text-playmu-gold-dark">
                      Pos Hikmah
                    </span>
                  )}

                  {/* Stepping Stone Circle */}
                  <div
                    className={cn(
                      "relative z-10 flex h-11 w-11 items-center justify-center rounded-full border-2 border-b-4 text-xs font-extrabold transition-all duration-300",
                      isCompleted && ans?.is_correct
                        ? "border-emerald-700 bg-playmu-sage-dark text-white shadow-sm"
                        : isCompleted && !ans?.is_correct
                          ? "border-amber-600 bg-amber-400 text-white shadow-sm"
                          : isActive
                            ? "scale-110 border-playmu-gold-dark bg-playmu-gold text-playmu-navy-dark ring-4 ring-playmu-gold/30 shadow-md"
                            : "border-playmu-cream-dark bg-white/90 text-playmu-navy/45"
                    )}
                    title={`Soal #${idx + 1}`}
                  >
                    {isCompleted ? (
                      ans?.is_correct ? (
                        <CheckCircle2 className="h-5 w-5" />
                      ) : (
                        <XCircle className="h-5 w-5" />
                      )
                    ) : isActive ? (
                      <span>{idx + 1}</span>
                    ) : (
                      <Lock className="h-3.5 w-3.5 opacity-60" />
                    )}
                  </div>
                </div>

                {/* Connector Path */}
                <div
                  className={cn(
                    "mx-1 h-1 w-6 rounded-full transition-colors duration-300 sm:w-8",
                    idx < answers.length
                      ? answers[idx]?.is_correct
                        ? "bg-playmu-sage-dark"
                        : "bg-amber-400"
                      : "border-t-2 border-dashed border-playmu-navy/20 bg-transparent"
                  )}
                />
              </div>
            );
          })}

          {/* Finish Goal Node */}
          <div className="relative flex flex-col items-center">
            <div
              className={cn(
                "flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-b-4 shadow-sm transition-all",
                answers.length >= totalSteps
                  ? "border-playmu-gold-dark bg-playmu-gold text-playmu-navy-dark scale-105"
                  : isAlIslam
                    ? "border-playmu-navy-dark bg-playmu-navy text-playmu-gold"
                    : "border-emerald-800 bg-playmu-sage-dark text-playmu-gold"
              )}
              title="Gerbang Akhir"
            >
              <Flag className="h-5 w-5" />
            </div>
            <span className="mt-1 text-[10px] font-extrabold text-playmu-navy/70">
              Finis
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
