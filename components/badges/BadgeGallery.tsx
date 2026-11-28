"use client";

import { Award } from "lucide-react";
import type { BadgeKey } from "@/types/database";

/* ------------------------------------------------------------------ */
/*  Badge metadata                                                     */
/* ------------------------------------------------------------------ */

const BADGE_META: Record<
  BadgeKey,
  { label: string; description: string; emoji: string }
> = {
  knowledge_explorer: {
    label: "Knowledge Explorer",
    description: "Menjelajahi modul pengetahuan dengan tekun",
    emoji: "🔍",
  },
  critical_thinker: {
    label: "Critical Thinker",
    description: "Menjawab tantangan analitis dengan cermat",
    emoji: "🧠",
  },
  islamic_character: {
    label: "Islamic Character",
    description: "Menunjukkan akhlak Islami dalam belajar",
    emoji: "🌙",
  },
  history_adventurer: {
    label: "History Adventurer",
    description: "Menjelajahi sejarah Muhammadiyah",
    emoji: "🏛️",
  },
  playmu_champion: {
    label: "PlayMU Champion",
    description: "Menyelesaikan seluruh misi petualangan",
    emoji: "🏆",
  },
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

interface BadgeItem {
  id: string;
  badge_key: string;
  unlocked_at: string;
}

interface BadgeGalleryProps {
  badges: BadgeItem[];
}

export default function BadgeGallery({ badges }: BadgeGalleryProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {badges.map((badge) => {
        const meta = BADGE_META[badge.badge_key as BadgeKey];
        const label = meta?.label ?? badge.badge_key;
        const desc = meta?.description ?? "";
        const emoji = meta?.emoji ?? "🏅";

        return (
          <div
            key={badge.id}
            className="group relative rounded-2xl border-2 border-playmu-gold/40 bg-gradient-to-b from-playmu-cream to-white p-3 text-center shadow-sm hover:shadow-md hover:border-playmu-gold transition-all"
          >
            {/* Emoji badge icon */}
            <div className="mx-auto mb-1.5 flex h-12 w-12 items-center justify-center rounded-full bg-playmu-gold/20 text-2xl ring-2 ring-playmu-gold/30 group-hover:ring-playmu-gold/60 transition-all">
              {emoji}
            </div>
            <p className="text-xs font-bold text-playmu-navy leading-tight">
              {label}
            </p>
            {desc && (
              <p className="mt-0.5 text-[10px] text-playmu-navy/55 leading-tight">
                {desc}
              </p>
            )}
            {/* Gold star accent */}
            <Award className="absolute -top-1.5 -right-1.5 h-5 w-5 text-playmu-gold opacity-70" />
          </div>
        );
      })}
    </div>
  );
}
