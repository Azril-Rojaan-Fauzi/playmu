"use client";

import { LanternIcon } from "@/components/decorations/LanternIcon";

/* ------------------------------------------------------------------ */
/*  TeacherNoteCard — gold‑framed card with Islamic lantern ornament   */
/* ------------------------------------------------------------------ */

interface TeacherNoteCardProps {
  content: string;
  teacherName?: string;
}

export default function TeacherNoteCard({
  content,
  teacherName = "Guru Kelasmu",
}: TeacherNoteCardProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl border-2 border-playmu-gold/50 bg-gradient-to-br from-playmu-cream to-white p-5 shadow-md">
      {/* Decorative lanterns */}
      <div className="absolute -top-2 -left-2 opacity-20">
        <LanternIcon size={44} />
      </div>
      <div className="absolute -top-1 -right-3 opacity-15">
        <LanternIcon size={36} />
      </div>

      <div className="relative text-center space-y-2">
        <p className="text-xs font-bold text-playmu-gold-dark uppercase tracking-wider">
          ✨ Pesan Apresiasi Guru ✨
        </p>
        <p className="text-sm italic text-playmu-navy leading-relaxed px-2">
          &ldquo;{content}&rdquo;
        </p>
        <p className="text-xs text-playmu-navy/50 font-medium">
          — {teacherName}
        </p>
      </div>
    </div>
  );
}
