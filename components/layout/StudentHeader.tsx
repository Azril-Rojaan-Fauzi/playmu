"use client";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Star, Zap, Wifi, WifiOff, Volume2, VolumeX } from "lucide-react";
import { useEffect, useState } from "react";
import { useAudio } from "@/context/AudioContext";
import { playTapSound } from "@/lib/sound";
import {
  flushPendingSubmissions,
  registerResilientSyncListener,
} from "@/lib/resilient-sync";

/* ------------------------------------------------------------------ */
/*  StudentHeader — Nama, Jenjang, XP, Poin, koneksi                   */
/* ------------------------------------------------------------------ */

export interface StudentHeaderProps {
  studentName: string;
  gradeLevel: string;
  totalXp: number;
  totalPoints: number;
  currentLevel: number;
  className?: string;
}

/** XP needed per level */
const XP_PER_LEVEL = 100;

export function StudentHeader({
  studentName,
  gradeLevel,
  totalXp,
  totalPoints,
  currentLevel,
  className,
}: StudentHeaderProps) {
  const [online, setOnline] = useState(true);
  const { sfxEnabled, toggleSfx } = useAudio();

  useEffect(() => {
    registerResilientSyncListener();
    const update = () => {
      setOnline(navigator.onLine);
      if (navigator.onLine) {
        void flushPendingSubmissions();
      }
    };
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    update();
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  const xpInCurrentLevel = totalXp % XP_PER_LEVEL;

  return (
    <header
      className={cn(
        "sticky top-0 z-40 flex items-center gap-3 bg-white/80 backdrop-blur-md px-4 py-2.5 shadow-sm border-b border-playmu-sky-light/50",
        className,
      )}
    >
      {/* name + grade */}
      <div className="flex flex-col min-w-0 mr-auto">
        <span className="truncate text-sm font-bold text-playmu-navy leading-tight">
          {studentName}
        </span>
        <Badge variant="sky" className="mt-0.5 w-fit text-[10px]">
          Kelas {gradeLevel}
        </Badge>
      </div>

      {/* XP bar + level */}
      <div className="hidden sm:flex flex-col items-end gap-0.5 min-w-[120px]">
        <span className="text-[10px] font-semibold text-playmu-navy/60">
          Lv.{currentLevel} — {xpInCurrentLevel}/{XP_PER_LEVEL} XP
        </span>
        <ProgressBar value={xpInCurrentLevel} max={XP_PER_LEVEL} size="sm" className="w-full" />
      </div>

      {/* XP (mobile) */}
      <div className="flex sm:hidden items-center gap-1 text-xs font-semibold text-playmu-sage-dark">
        <Zap className="h-3.5 w-3.5" />
        {totalXp}
      </div>

      {/* Points */}
      <div className="flex items-center gap-1 text-xs font-semibold text-playmu-gold-dark">
        <Star className="h-3.5 w-3.5" />
        {totalPoints}
      </div>

      {/* Online indicator */}
      <div
        className={cn(
          "flex items-center gap-1 text-[10px] font-medium",
          online ? "text-emerald-500" : "text-red-400",
        )}
        title={online ? "Terhubung" : "Tidak terhubung"}
      >
        {online ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
      </div>

      {/* Sound SFX Toggle (48x48 thumb-friendly target) */}
      <button
        type="button"
        onClick={() => {
          toggleSfx();
          if (!sfxEnabled) {
            setTimeout(() => playTapSound(), 20);
          }
        }}
        aria-label={sfxEnabled ? "Matikan efek suara" : "Nyalakan efek suara"}
        title={sfxEnabled ? "Suara Aktif (Klik untuk bisukan)" : "Suara Dibisukan"}
        className={cn(
          "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border transition-all active:scale-95 cursor-pointer",
          sfxEnabled
            ? "border-playmu-sky-light bg-playmu-sky-light/40 text-playmu-navy hover:bg-playmu-sky-light"
            : "border-slate-200 bg-slate-100 text-slate-400 hover:text-slate-600"
        )}
      >
        {sfxEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
      </button>
    </header>
  );
}
