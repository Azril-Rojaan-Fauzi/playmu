"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Flame, Move, Star, Sun, Trees, Waves, X } from "lucide-react";
import { MuslimAvatar } from "@/components/avatar/MuslimAvatar";
import { loadAvatarConfig } from "@/lib/avatar-storage";
import { DEFAULT_AVATAR_CONFIG, type MuslimAvatarConfig } from "@/types/avatar";
import { cn } from "@/lib/utils";
import type {
  QuizAttemptAnswer,
  QuizMapTheme,
  TeacherQuizQuestion,
} from "@/types/quiz";

interface QuizBoardMapProps {
  theme: QuizMapTheme;
  questions: TeacherQuizQuestion[];
  answersByQuestionId: Record<string, QuizAttemptAnswer>;
  activeQuestionId: string | null;
  movingToQuestionId?: string | null;
  lastCompletedQuestionId: string | null;
  streak: number;
  onSelectNode: (question: TeacherQuizQuestion) => void;
  onArriveAtNode?: (questionId: string) => void;
}

interface PercentPoint {
  x: number; // 0..100 (% of map width)
  y: number; // 0..100 (% of map height)
}

const MAP_WIDTH = 1088; // Exact 16:9 ratio (1088 x 612)
const MAP_HEIGHT = 612;

/**
 * Titik jalur yang sudah disesuaikan langsung dengan jalan/pulau/tenda
 * pada masing-masing gambar latar (16:9).
 */
const THEME_WAYPOINTS: Record<QuizMapTheme, PercentPoint[]> = {
  hutan: [
    { x: 10, y: 14 },
    { x: 18, y: 35 },
    { x: 38, y: 35 },
    { x: 53, y: 36 },
    { x: 75, y: 30 },
    { x: 81, y: 52 },
    { x: 74, y: 72 },
    { x: 58, y: 68 },
    { x: 46, y: 72 },
    { x: 28, y: 74 },
    { x: 16, y: 84 },
  ],
  laut: [
    { x: 16, y: 32 },
    { x: 19, y: 56 },
    { x: 19, y: 81 },
    { x: 31, y: 63 },
    { x: 34, y: 36 },
    { x: 62, y: 53 },
    { x: 82, y: 31 },
    { x: 87, y: 73 },
  ],
  gurun: [
    { x: 14, y: 53 },
    { x: 31, y: 54 },
    { x: 41, y: 40 },
    { x: 51, y: 26 },
    { x: 72, y: 23 },
    { x: 85, y: 44 },
    { x: 81, y: 74 },
    { x: 66, y: 78 },
    { x: 45, y: 73 },
    { x: 30, y: 84 },
  ],
};

function getWaypointsForCount(
  basePoints: PercentPoint[],
  count: number
): PercentPoint[] {
  if (count <= 0) return [];
  if (count === 1) return [basePoints[Math.floor(basePoints.length / 2)]];
  if (count <= basePoints.length) {
    // Ambil titik yang tersebar rapi sepanjang rute utama
    return Array.from({ length: count }, (_, i) => {
      const idx = Math.round((i * (basePoints.length - 1)) / (count - 1));
      return basePoints[idx];
    });
  }

  // Jika jumlah soal lebih banyak dari titik dasar, interpolasikan sepanjang segmen rute
  return Array.from({ length: count }, (_, i) => {
    const t = (i / (count - 1)) * (basePoints.length - 1);
    const idx = Math.min(basePoints.length - 2, Math.floor(t));
    const frac = t - idx;
    const p0 = basePoints[idx];
    const p1 = basePoints[idx + 1];
    return {
      x: p0.x + (p1.x - p0.x) * frac,
      y: p0.y + (p1.y - p0.y) * frac,
    };
  });
}

const THEME_META: Record<
  QuizMapTheme,
  {
    label: string;
    Icon: typeof Trees;
    badgeClass: string;
    bgImage: string;
  }
> = {
  hutan: {
    label: "Tema Hutan & Desa Hijau",
    Icon: Trees,
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-300",
    bgImage: "/images/maps/hutan.jpg",
  },
  laut: {
    label: "Tema Laut & Kepulauan",
    Icon: Waves,
    badgeClass: "bg-sky-100 text-sky-800 border-sky-300",
    bgImage: "/images/maps/laut.jpg",
  },
  gurun: {
    label: "Tema Gurun Pasir & Oasis",
    Icon: Sun,
    badgeClass: "bg-amber-100 text-amber-800 border-amber-300",
    bgImage: "/images/maps/gurun.jpg",
  },
};

function cubicBezierPoint(
  p0: PercentPoint,
  c1: PercentPoint,
  c2: PercentPoint,
  p3: PercentPoint,
  t: number
): PercentPoint {
  const mt = 1 - t;
  const mt2 = mt * mt;
  const t2 = t * t;
  const a = mt2 * mt;
  const b = 3 * mt2 * t;
  const c = 3 * mt * t2;
  const d = t2 * t;
  return {
    x: a * p0.x + b * c1.x + c * c2.x + d * p3.x,
    y: a * p0.y + b * c1.y + c * c2.y + d * p3.y,
  };
}

function samplePathBetweenNodes(
  waypoints: PercentPoint[],
  fromIdx: number,
  toIdx: number,
  progress: number
): PercentPoint {
  if (waypoints.length === 0) return { x: 10, y: 50 };
  if (fromIdx === toIdx) return waypoints[toIdx] ?? waypoints[0];

  const dir = toIdx > fromIdx ? 1 : -1;
  const totalSegments = Math.abs(toIdx - fromIdx);
  const scaled = Math.min(totalSegments - 1e-6, Math.max(0, progress * totalSegments));
  const segOffset = Math.floor(scaled);
  const localT = scaled - segOffset;

  const startIdx = fromIdx + dir * segOffset;
  const endIdx = startIdx + dir;

  // Kurva didefinisikan pada segmen (lowIdx -> lowIdx + 1)
  const lowIdx = Math.min(startIdx, endIdx);
  const pLow = waypoints[lowIdx];
  const pHigh = waypoints[lowIdx + 1];
  const cx = (pLow.x + pHigh.x) / 2;
  const c1 = { x: cx, y: pLow.y };
  const c2 = { x: cx, y: pHigh.y };

  const t = dir === 1 ? localT : 1 - localT;
  return cubicBezierPoint(pLow, c1, c2, pHigh, t);
}

export function QuizBoardMap({
  theme,
  questions,
  answersByQuestionId,
  activeQuestionId,
  movingToQuestionId = null,
  lastCompletedQuestionId,
  streak,
  onSelectNode,
  onArriveAtNode,
}: QuizBoardMapProps) {
  const [avatarConfig, setAvatarConfig] = useState<MuslimAvatarConfig>(
    DEFAULT_AVATAR_CONFIG
  );
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const focusNodeRef = useRef<HTMLButtonElement | null>(null);
  const dragStateRef = useRef<{
    isDragging: boolean;
    startX: number;
    startY: number;
    scrollLeft: number;
    scrollTop: number;
    hasMoved: boolean;
  }>({
    isDragging: false,
    startX: 0,
    startY: 0,
    scrollLeft: 0,
    scrollTop: 0,
    hasMoved: false,
  });
  const [isDraggingUI, setIsDraggingUI] = useState(false);

  useEffect(() => {
    setAvatarConfig(loadAvatarConfig());
  }, []);

  const meta = THEME_META[theme] ?? THEME_META.hutan;
  const ThemeIcon = meta.Icon;

  const waypoints = useMemo(() => {
    const base = THEME_WAYPOINTS[theme] ?? THEME_WAYPOINTS.hutan;
    return getWaypointsForCount(base, questions.length);
  }, [theme, questions.length]);

  const pixelCoords = useMemo(
    () =>
      waypoints.map((pt) => ({
        x: (pt.x / 100) * MAP_WIDTH,
        y: (pt.y / 100) * MAP_HEIGHT,
      })),
    [waypoints]
  );

  // Path SVG mulus mengikuti koordinat jalan asli pada gambar
  const roadPath = useMemo(() => {
    if (pixelCoords.length <= 1) return "";
    let d = `M ${pixelCoords[0].x} ${pixelCoords[0].y}`;
    for (let i = 0; i < pixelCoords.length - 1; i++) {
      const p0 = pixelCoords[i];
      const p1 = pixelCoords[i + 1];
      const cx = (p0.x + p1.x) / 2;
      d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    return d;
  }, [pixelCoords]);

  const avatarTargetId =
    movingToQuestionId ?? activeQuestionId ?? lastCompletedQuestionId;
  const avatarTargetIndex = useMemo(() => {
    if (!avatarTargetId) return 0;
    const idx = questions.findIndex((q) => q.id === avatarTargetId);
    return idx >= 0 ? idx : 0;
  }, [questions, avatarTargetId]);

  const currentAvatarIndexRef = useRef<number>(avatarTargetIndex);
  const [animatedPos, setAnimatedPos] = useState<PercentPoint | null>(null);
  const onArriveRef = useRef(onArriveAtNode);
  useEffect(() => {
    onArriveRef.current = onArriveAtNode;
  }, [onArriveAtNode]);

  // Sinkronkan posisi awal / setelah refresh saat tidak sedang animasi berjalan
  useEffect(() => {
    if (!movingToQuestionId) {
      currentAvatarIndexRef.current = avatarTargetIndex;
      setAnimatedPos(null);
    }
  }, [movingToQuestionId, avatarTargetIndex]);

  // Animasikan avatar menyusuri garis putih putus-putus hingga sampai ke pos tujuan
  useEffect(() => {
    if (!movingToQuestionId || waypoints.length === 0) return;
    const toIdx = questions.findIndex((q) => q.id === movingToQuestionId);
    if (toIdx < 0) return;

    const fromIdx = currentAvatarIndexRef.current;
    const steps = Math.abs(toIdx - fromIdx);
    const durationMs = steps === 0 ? 450 : Math.min(3400, Math.max(950, steps * 750));

    let rafId = 0;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const raw = Math.min(1, elapsed / durationMs);
      // Smooth ease-in-out
      const eased =
        raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;

      const pt = samplePathBetweenNodes(waypoints, fromIdx, toIdx, eased);
      setAnimatedPos(pt);

      // Kamera peta ikut menggeser perlahan mengikuti avatar
      const scroller = scrollContainerRef.current;
      if (scroller) {
        const targetX = (pt.x / 100) * MAP_WIDTH - scroller.clientWidth / 2;
        const targetY = (pt.y / 100) * MAP_HEIGHT - scroller.clientHeight / 2;
        scroller.scrollLeft = Math.max(0, targetX);
        scroller.scrollTop = Math.max(0, targetY);
      }

      if (raw < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        currentAvatarIndexRef.current = toIdx;
        setAnimatedPos(null);
        onArriveRef.current?.(movingToQuestionId);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [movingToQuestionId, questions, waypoints]);

  const avatarPoint =
    animatedPos ?? waypoints[avatarTargetIndex] ?? { x: 10, y: 50 };

  useEffect(() => {
    if (focusNodeRef.current) {
      focusNodeRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center",
        inline: "center",
      });
    }
  }, [avatarTargetId]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Jangan mulai drag jika user menekan langsung tombol pos
    if ((e.target as HTMLElement).closest("button")) return;
    const el = scrollContainerRef.current;
    if (!el) return;
    dragStateRef.current = {
      isDragging: true,
      startX: e.clientX,
      startY: e.clientY,
      scrollLeft: el.scrollLeft,
      scrollTop: el.scrollTop,
      hasMoved: false,
    };
    setIsDraggingUI(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    if (!state.isDragging) return;
    const el = scrollContainerRef.current;
    if (!el) return;
    const dx = e.clientX - state.startX;
    const dy = e.clientY - state.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      state.hasMoved = true;
    }
    el.scrollLeft = state.scrollLeft - dx;
    el.scrollTop = state.scrollTop - dy;
  };

  const stopDragging = () => {
    dragStateRef.current.isDragging = false;
    setIsDraggingUI(false);
  };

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
            <span className="h-3 w-3 rounded-full border border-orange-700 bg-orange-500" />
            Pilih Bebas
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-3 w-3 rounded-full border border-amber-600 bg-amber-400" />
            Selesai
          </span>
        </div>
      </div>

      {/* Peta Board-Game 16:9 yang Bisa Digeser-Geser (Pan & Scroll) */}
      <div className="relative overflow-hidden rounded-3xl border-4 border-white shadow-lg">
        <div
          ref={scrollContainerRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={stopDragging}
          onPointerLeave={stopDragging}
          onPointerCancel={stopDragging}
          className={cn(
            "no-scrollbar h-[380px] sm:h-[460px] overflow-auto overscroll-contain touch-pan-x touch-pan-y select-none",
            isDraggingUI ? "cursor-grabbing" : "cursor-grab"
          )}
        >
          <div
            className="relative"
            style={{ width: `${MAP_WIDTH}px`, height: `${MAP_HEIGHT}px` }}
          >
            {/* Gambar Latar Penuh 16:9 (Tanpa Terpotong) */}
            <div
              className="absolute inset-0 bg-cover bg-center bg-no-repeat"
              style={{
                backgroundImage: `url(${meta.bgImage})`,
                imageRendering: "pixelated",
              }}
            />

            {/* Garis Putih Putus-Putus Mengikuti Path */}
            <svg
              viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              {roadPath && (
                <path
                  d={roadPath}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeOpacity="0.92"
                  strokeWidth="3"
                  strokeDasharray="9 9"
                  strokeLinecap="round"
                />
              )}
            </svg>

            {/* Avatar Siswa tunggal yang menyusuri garis putih putus-putus */}
            {questions.length > 0 && (
              <div
                className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: `${avatarPoint.x}%`,
                  top: `calc(${avatarPoint.y}% - 28px)`,
                }}
              >
                <div
                  className={cn(
                    movingToQuestionId ? "animate-bounce scale-110" : "animate-bounce"
                  )}
                >
                  <MuslimAvatar
                    config={avatarConfig}
                    size="xs"
                    className="h-9 w-9 border-2 border-white shadow-lg"
                  />
                </div>
              </div>
            )}

            {/* Titik Bulat Pos Soal */}
            {questions.map((q, idx) => {
              const pt = waypoints[idx];
              const ans = answersByQuestionId[q.id];
              const isCompleted = Boolean(ans);
              const isCorrect = Boolean(ans?.is_correct);
              const isActive = activeQuestionId === q.id;
              const isMovingHere = movingToQuestionId === q.id;
              const isLockedByOther =
                (activeQuestionId !== null && !isActive) ||
                (movingToQuestionId !== null && !isMovingHere);
              const isFocusedNode = idx === avatarTargetIndex;

              return (
                <div
                  key={q.id}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                >
                  <button
                    ref={isFocusedNode ? focusNodeRef : undefined}
                    type="button"
                    disabled={isCompleted || isLockedByOther}
                    onClick={() => onSelectNode(q)}
                    className={cn(
                      "relative z-20 flex h-10 w-10 items-center justify-center rounded-full border-2 border-b-4 text-xs font-extrabold shadow-md transition-all",
                      isCompleted && isCorrect
                        ? "border-amber-600 bg-amber-400 text-amber-950 cursor-default"
                        : isCompleted && !isCorrect
                          ? "border-rose-700 bg-rose-500 text-white cursor-default"
                          : isActive || isMovingHere
                            ? "scale-115 border-sky-700 bg-sky-500 text-white ring-4 ring-sky-300/75 cursor-pointer"
                            : isLockedByOther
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
                        <Star className="h-4 w-4 fill-current" />
                      ) : (
                        <X className="h-4 w-4" />
                      )
                    ) : isActive ? (
                      <Check className="h-4 w-4 animate-pulse" />
                    ) : (
                      <span>{idx + 1}</span>
                    )}
                  </button>

                  <span className="mt-1 block rounded-full bg-playmu-navy/75 px-1.5 py-0.5 text-center text-[10px] font-extrabold text-white shadow-xs">
                    Pos {idx + 1}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Petunjuk geser peta */}
        <div className="flex items-center justify-center gap-1.5 bg-playmu-navy/90 py-1.5 text-[11px] font-bold text-white">
          <Move className="h-3.5 w-3.5 text-playmu-gold" />
          <span>
            Geser peta untuk melihat seluruh area, lalu ketuk titik oranye mana saja!
          </span>
        </div>
      </div>
    </div>
  );
}
