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
    skyBg: string;
    roadOuter: string;
    roadInner: string;
    roadDash: string;
  }
> = {
  hutan: {
    label: "Tema Hutan & Desa Hijau",
    Icon: Trees,
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-300",
    skyBg: "#7BC950",
    roadOuter: "#6B7280",
    roadInner: "#D6D3D1",
    roadDash: "#F5F5F4",
  },
  laut: {
    label: "Tema Laut & Kepulauan",
    Icon: Waves,
    badgeClass: "bg-sky-100 text-sky-800 border-sky-300",
    skyBg: "#0EA5E9",
    roadOuter: "#92400E",
    roadInner: "#FDE68A",
    roadDash: "#B45309",
  },
  gurun: {
    label: "Tema Gurun Pasir & Oasis",
    Icon: Sun,
    badgeClass: "bg-amber-100 text-amber-800 border-amber-300",
    skyBg: "#F59E0B",
    roadOuter: "#9A3412",
    roadInner: "#FDBA74",
    roadDash: "#FFF7ED",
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
            className="relative select-none"
            style={{ width: `${mapWidth}px`, height: `${mapHeight}px` }}
          >
            {/* SVG Background Scenery + Winding Road */}
            <svg
              viewBox={`0 0 ${mapWidth} ${mapHeight}`}
              className="absolute inset-0 h-full w-full"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="hutan-bg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#86EFAC" />
                  <stop offset="45%" stopColor="#65B741" />
                  <stop offset="100%" stopColor="#4D9B2A" />
                </linearGradient>
                <linearGradient id="laut-bg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7DD3FC" />
                  <stop offset="50%" stopColor="#0EA5E9" />
                  <stop offset="100%" stopColor="#0369A1" />
                </linearGradient>
                <linearGradient id="gurun-bg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FDE68A" />
                  <stop offset="55%" stopColor="#FBBF24" />
                  <stop offset="100%" stopColor="#D97706" />
                </linearGradient>
              </defs>

              {/* Base Biome Background */}
              <rect
                width={mapWidth}
                height={mapHeight}
                fill={
                  theme === "laut"
                    ? "url(#laut-bg)"
                    : theme === "gurun"
                      ? "url(#gurun-bg)"
                      : "url(#hutan-bg)"
                }
              />

              {/* Biome-specific Scenery */}
              {theme === "hutan" && (
                <g>
                  {/* Rolling hills */}
                  <ellipse
                    cx={mapWidth * 0.2}
                    cy={340}
                    rx={260}
                    ry={70}
                    fill="#438A22"
                    opacity="0.45"
                  />
                  <ellipse
                    cx={mapWidth * 0.72}
                    cy={345}
                    rx={300}
                    ry={75}
                    fill="#438A22"
                    opacity="0.4"
                  />
                  {/* Small winding stream at top right */}
                  <path
                    d={`M ${mapWidth - 190} 0 Q ${mapWidth - 130} 45 ${mapWidth - 60} 35 T ${mapWidth} 80`}
                    fill="none"
                    stroke="#38BDF8"
                    strokeWidth="18"
                    strokeLinecap="round"
                    opacity="0.7"
                  />
                  {/* Trees & Houses along the map */}
                  {coords.map((c, idx) => {
                    const topY = c.y > 180 ? c.y - 82 : c.y + 68;
                    const clampedY = Math.max(42, Math.min(315, topY));
                    return idx % 2 === 0 ? (
                      /* Rumah / Pendopo kecil */
                      <g
                        key={`scenery-${idx}`}
                        transform={`translate(${c.x - 24}, ${clampedY - 22})`}
                      >
                        <rect
                          x="6"
                          y="16"
                          width="36"
                          height="24"
                          rx="3"
                          fill="#FEF3C7"
                          stroke="#78350F"
                          strokeWidth="1.5"
                        />
                        <polygon
                          points="2,18 24,2 46,18"
                          fill={idx % 4 === 0 ? "#EA580C" : "#2563EB"}
                          stroke="#78350F"
                          strokeWidth="1.5"
                        />
                        <rect
                          x="19"
                          y="26"
                          width="10"
                          height="14"
                          rx="1.5"
                          fill="#92400E"
                        />
                      </g>
                    ) : (
                      /* Pohon rindang */
                      <g
                        key={`scenery-${idx}`}
                        transform={`translate(${c.x + 12}, ${clampedY - 18})`}
                      >
                        <rect
                          x="11"
                          y="20"
                          width="8"
                          height="16"
                          rx="2"
                          fill="#78350F"
                        />
                        <circle cx="15" cy="14" r="14" fill="#15803D" />
                        <circle cx="9" cy="18" r="10" fill="#16A34A" />
                        <circle cx="21" cy="18" r="10" fill="#22C55E" />
                      </g>
                    );
                  })}
                </g>
              )}

              {theme === "laut" && (
                <g>
                  {/* Ocean waves */}
                  {Array.from({ length: Math.ceil(mapWidth / 140) }).map(
                    (_, i) => (
                      <path
                        key={`wave-${i}`}
                        d={`M ${i * 140 + 20} ${65 + (i % 2) * 210} Q ${i * 140 + 45} ${55 + (i % 2) * 210} ${i * 140 + 70} ${65 + (i % 2) * 210}`}
                        fill="none"
                        stroke="rgba(255,255,255,0.45)"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                      />
                    )
                  )}
                  {/* Sandy islands beneath each node */}
                  {coords.map((c, idx) => (
                    <g key={`island-${idx}`}>
                      <ellipse
                        cx={c.x}
                        cy={c.y + 8}
                        rx="48"
                        ry="26"
                        fill="#FDE68A"
                        stroke="#F59E0B"
                        strokeWidth="2"
                      />
                      {idx % 2 === 1 && (
                        /* Little sailboat near island */
                        <g transform={`translate(${c.x + 34}, ${c.y - 46})`}>
                          <path
                            d="M 0 18 L 24 18 L 20 25 L 4 25 Z"
                            fill="#78350F"
                          />
                          <polygon points="12,2 12,17 22,17" fill="#FFFFFF" />
                        </g>
                      )}
                    </g>
                  ))}
                </g>
              )}

              {theme === "gurun" && (
                <g>
                  {/* Sand dune curves */}
                  <path
                    d={`M 0 120 Q ${mapWidth * 0.25} 60 ${mapWidth * 0.5} 125 T ${mapWidth} 100 L ${mapWidth} 0 L 0 0 Z`}
                    fill="#FEF3C7"
                    opacity="0.45"
                  />
                  <path
                    d={`M 0 320 Q ${mapWidth * 0.3} 275 ${mapWidth * 0.65} 325 T ${mapWidth} 295 L ${mapWidth} 360 L 0 360 Z`}
                    fill="#B45309"
                    opacity="0.22"
                  />
                  {/* Oasis pond */}
                  <ellipse
                    cx={mapWidth * 0.45}
                    cy={75}
                    rx="58"
                    ry="22"
                    fill="#38BDF8"
                    stroke="#0284C7"
                    strokeWidth="2.5"
                  />
                  {/* Palm trees & desert domes */}
                  {coords.map((c, idx) => {
                    const topY = c.y > 180 ? c.y - 78 : c.y + 66;
                    const clampedY = Math.max(46, Math.min(312, topY));
                    return idx % 2 === 0 ? (
                      /* Pohon kurma */
                      <g
                        key={`desert-${idx}`}
                        transform={`translate(${c.x - 10}, ${clampedY - 22})`}
                      >
                        <path
                          d="M12 36 Q15 22 13 10"
                          fill="none"
                          stroke="#78350F"
                          strokeWidth="4.5"
                          strokeLinecap="round"
                        />
                        <path
                          d="M13 10 Q2 6 0 15 M13 10 Q24 6 26 15 M13 10 Q13 0 6 3 M13 10 Q18 0 22 4"
                          fill="none"
                          stroke="#15803D"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                        />
                      </g>
                    ) : (
                      /* Tenda / Kubah kafilah */
                      <g
                        key={`desert-${idx}`}
                        transform={`translate(${c.x + 8}, ${clampedY - 16})`}
                      >
                        <polygon
                          points="0,24 18,4 36,24"
                          fill="#FFFBEB"
                          stroke="#9A3412"
                          strokeWidth="1.5"
                        />
                        <polygon points="14,24 18,12 22,24" fill="#9A3412" />
                      </g>
                    );
                  })}
                </g>
              )}

              {/* Winding Board-Game Road */}
              <path
                d={roadPath}
                fill="none"
                stroke={meta.roadOuter}
                strokeWidth="30"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={roadPath}
                fill="none"
                stroke={meta.roadInner}
                strokeWidth="22"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={roadPath}
                fill="none"
                stroke={meta.roadDash}
                strokeWidth="3"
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
                  style={{ left: `${coord.x}px`, top: `${coord.y}px` }}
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
