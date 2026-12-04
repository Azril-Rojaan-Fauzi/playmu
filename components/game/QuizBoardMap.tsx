"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Flame, Sparkles, Star, Sun, Trees, Waves, X } from "lucide-react";
import { MuslimAvatar } from "@/components/avatar/MuslimAvatar";
import { loadAvatarConfig } from "@/lib/avatar-storage";
import { DEFAULT_AVATAR_CONFIG, type MuslimAvatarConfig } from "@/types/avatar";
import { cn } from "@/lib/utils";
import type { QuizAttemptAnswer, QuizMapTheme, TeacherQuizQuestion } from "@/types/quiz";

interface QuizBoardMapProps {
  theme: QuizMapTheme;
  questions: TeacherQuizQuestion[];
  answersByQuestionId: Record<string, QuizAttemptAnswer>;
  activeQuestionId: string | null;
  lastCompletedQuestionId: string | null;
  streak: number;
  onSelectNode: (question: TeacherQuizQuestion) => void;
}

interface NodeCoord {
  x: number;
  y: number;
}

const THEME_META: Record<
  QuizMapTheme,
  {
    label: string;
    Icon: typeof Trees;
    badgeClass: string;
    bgImage: string;
    roadOuter: string;
    roadInner: string;
    roadDash: string;
  }
> = {
  hutan: {
    label: "Tema Hutan & Desa Hijau",
    Icon: Trees,
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-300",
    bgImage: "/images/maps/hutan.jpg",
    roadOuter: "rgba(68, 49, 29, 0.78)",
    roadInner: "rgba(245, 222, 179, 0.88)",
    roadDash: "rgba(255, 251, 235, 0.9)",
  },
  laut: {
    label: "Tema Laut & Kepulauan",
    Icon: Waves,
    badgeClass: "bg-sky-100 text-sky-800 border-sky-300",
    bgImage: "/images/maps/laut.jpg",
    roadOuter: "rgba(120, 53, 15, 0.82)",
    roadInner: "rgba(253, 230, 138, 0.9)",
    roadDash: "rgba(180, 83, 9, 0.75)",
  },
  gurun: {
    label: "Tema Gurun Pasir & Oasis",
    Icon: Sun,
    badgeClass: "bg-amber-100 text-amber-800 border-amber-300",
    bgImage: "/images/maps/gurun.jpg",
    roadOuter: "rgba(124, 45, 18, 0.8)",
    roadInner: "rgba(254, 215, 170, 0.9)",
    roadDash: "rgba(255, 247, 237, 0.9)",
  },
};

export function QuizBoardMap({
  theme,
  questions,
  answersByQuestionId,
  activeQuestionId,
  lastCompletedQuestionId,
  streak,
  onSelectNode,
}: QuizBoardMapProps) {
  const [avatarConfig, setAvatarConfig] = useState<MuslimAvatarConfig>(
    DEFAULT_AVATAR_CONFIG
  );
  const focusNodeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    setAvatarConfig(loadAvatarConfig());
  }, []);

  const meta = THEME_META[theme] ?? THEME_META.hutan;
  const ThemeIcon = meta.Icon;

  const mapWidth = Math.max(760, questions.length * 145 + 120);
  const mapHeight = 360;

  // Hitung koordinat berkelok untuk setiap titik soal
  const coords: NodeCoord[] = useMemo(() => {
    const startX = 95;
    const stepX =
      questions.length > 1
        ? (mapWidth - 190) / (questions.length - 1)
        : 0;
    const yWave = [195, 115, 210, 265, 145];
    return questions.map((_, idx) => ({
      x: questions.length === 1 ? mapWidth / 2 : Math.round(startX + idx * stepX),
      y: yWave[idx % yWave.length],
    }));
  }, [questions, mapWidth]);

  // Buat path SVG kurva mulus menghubungkan semua titik
  const roadPath = useMemo(() => {
    if (coords.length === 0) return "";
    if (coords.length === 1) {
      return `M 40 ${coords[0].y} L ${mapWidth - 40} ${coords[0].y}`;
    }
    let d = `M ${coords[0].x} ${coords[0].y}`;
    for (let i = 0; i < coords.length - 1; i++) {
      const p0 = coords[i];
      const p1 = coords[i + 1];
      const cx = (p0.x + p1.x) / 2;
      d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    return d;
  }, [coords, mapWidth]);

  const avatarTargetId = activeQuestionId ?? lastCompletedQuestionId;

  useEffect(() => {
    if (focusNodeRef.current) {
      focusNodeRef.current.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "center",
      });
    }
  }, [avatarTargetId]);

  const completedCount = Object.keys(answersByQuestionId).length;

  return (
    <div className="space-y-3">
      {/* Info Bar Peta */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-playmu-cream-dark bg-white/95 px-4 py-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-extrabold",
              meta.badgeClass
            )}
          >
            <ThemeIcon className="h-3.5 w-3.5" />
            {meta.label}
          </span>
          <span className="text-xs font-bold text-playmu-navy">
            {completedCount}/{questions.length} Pos Selesai
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] font-bold text-playmu-navy/75">
          {streak >= 2 && (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-100 px-2.5 py-0.5 text-amber-800 animate-bounce">
              <Flame className="h-3.5 w-3.5 text-amber-600" />
              {streak}x Beruntun!
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            <span className="h-3 w-3 rounded-full bg-orange-500 border border-orange-700" />
            Pilih Bebas
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-3 w-3 rounded-full bg-amber-400 border border-amber-600" />
            Selesai
          </span>
        </div>
      </div>

      {/* Peta Board-Game Scrollable */}
      <div className="relative overflow-hidden rounded-3xl border-4 border-white shadow-lg">
        <div className="overflow-x-auto overscroll-x-contain">
          <div
            className="relative w-full select-none"
            style={{ minWidth: `${mapWidth}px`, height: `${mapHeight}px` }}
          >
            {/* Stardew Valley-style Pixel Art Background */}
            <div
              className={cn(
                "absolute inset-0 bg-center",
                questions.length <= 6 ? "bg-cover bg-no-repeat" : "bg-repeat-x"
              )}
              style={{
                backgroundImage: `url(${meta.bgImage})`,
                backgroundSize: questions.length <= 6 ? "cover" : "auto 100%",
                imageRendering: "pixelated",
              }}
            />
            <div className="absolute inset-0 bg-black/10" />

            {/* SVG Winding Dashed Connector Line */}
            <svg
              viewBox={`0 0 ${mapWidth} ${mapHeight}`}
              className="absolute inset-0 h-full w-full"
              preserveAspectRatio="none"
            >
              <path
                d={roadPath}
                fill="none"
                stroke="#FFFFFF"
                strokeOpacity="0.92"
                strokeWidth="3.5"
                strokeDasharray="10 10"
                strokeLinecap="round"
              />
            </svg>

            {/* Interactive Circular Nodes ("Bulet-Bulet") */}
            {questions.map((q, idx) => {
              const coord = coords[idx];
              const ans = answersByQuestionId[q.id];
              const isCompleted = Boolean(ans);
              const isCorrect = Boolean(ans?.is_correct);
              const isActive = activeQuestionId === q.id;
              const showAvatarHere =
                avatarTargetId === q.id ||
                (!avatarTargetId && idx === 0);

              return (
                <div
                  key={q.id}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                  style={{
                    left: `${(coord.x / mapWidth) * 100}%`,
                    top: `${(coord.y / mapHeight) * 100}%`,
                  }}
                >
                  {/* Avatar Siswa berdiri di atas titik aktif/terakhir */}
                  {showAvatarHere && (
                    <div className="pointer-events-none absolute -top-11 left-1/2 z-30 -translate-x-1/2 animate-bounce">
                      <MuslimAvatar
                        config={avatarConfig}
                        size="xs"
                        className="h-9 w-9 border-2 border-white shadow-md"
                      />
                    </div>
                  )}

                  <button
                    ref={showAvatarHere ? focusNodeRef : undefined}
                    type="button"
                    disabled={isCompleted || (activeQuestionId !== null && !isActive)}
                    onClick={() => onSelectNode(q)}
                    className={cn(
                      "relative z-20 flex h-12 w-12 items-center justify-center rounded-full border-2 border-b-4 text-sm font-extrabold shadow-md transition-all",
                      isCompleted && isCorrect
                        ? "border-amber-600 bg-amber-400 text-amber-950 cursor-default"
                        : isCompleted && !isCorrect
                          ? "border-rose-700 bg-rose-500 text-white cursor-default"
                          : isActive
                            ? "scale-115 border-sky-700 bg-sky-500 text-white ring-4 ring-sky-300/70 cursor-pointer"
                            : activeQuestionId !== null
                              ? "border-orange-700/60 bg-orange-400/80 text-white opacity-70 cursor-not-allowed"
                              : "border-orange-700 bg-orange-500 text-white hover:scale-110 hover:bg-orange-400 cursor-pointer"
                    )}
                    title={
                      isCompleted
                        ? `Pos #${idx + 1} (Selesai)`
                        : `Buka Soal Pos #${idx + 1}`
                    }
                  >
                    {isCompleted ? (
                      isCorrect ? (
                        <Star className="h-5 w-5 fill-current" />
                      ) : (
                        <X className="h-5 w-5" />
                      )
                    ) : isActive ? (
                      <Check className="h-5 w-5 animate-pulse" />
                    ) : (
                      <span>{idx + 1}</span>
                    )}
                  </button>

                  <span className="mt-1 block text-center text-[10px] font-extrabold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
                    Pos {idx + 1}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Mobile scroll hint */}
        <div className="flex items-center justify-center gap-1.5 bg-playmu-navy/90 py-1.5 text-[11px] font-bold text-white sm:hidden">
          <Sparkles className="h-3 w-3 text-playmu-gold" />
          <span>Geser peta ke kanan/kiri lalu ketuk titik oranye mana saja!</span>
        </div>
      </div>
    </div>
  );
}
