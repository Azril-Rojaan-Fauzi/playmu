"use client";

import Link from "next/link";
import { BookOpen, ArrowRight } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import type { ModuleWithChallenges } from "@/actions/adventure-actions";
import type { GateType, GradeLevel } from "@/types/database";

interface MaterialsModalProps {
  open: boolean;
  onClose: () => void;
  grade: GradeLevel;
  gate: GateType;
  modules: ModuleWithChallenges[];
}

export function MaterialsModal({
  open,
  onClose,
  grade,
  gate,
  modules,
}: MaterialsModalProps) {
  const gateLabel =
    gate === "kemuhammadiyahan" ? "Gerbang Kemuhammadiyahan" : "Gerbang Al-Islam";

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Materi Kelas ${grade} — ${gateLabel}`}
      maxWidth="max-w-xl"
    >
      <div className="space-y-3 max-h-[65vh] overflow-y-auto pr-1">
        {modules.length === 0 ? (
          <div className="rounded-xl border border-dashed border-playmu-navy/20 bg-playmu-cream/40 p-6 text-center text-sm text-playmu-navy/65">
            Belum ada materi tersedia untuk Kelas {grade} di {gateLabel}.
          </div>
        ) : (
          modules.map((mod, idx) => (
            <Link
              key={mod.id}
              href={`/module/${mod.id}`}
              onClick={onClose}
              className="group flex items-start gap-3.5 rounded-xl border border-playmu-sky-light bg-playmu-cream/30 p-3.5 transition-all hover:border-playmu-navy/40 hover:bg-playmu-sky-light/30"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-playmu-navy text-white shadow-sm">
                <BookOpen className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <Badge variant={gate === "al_islam" ? "navy" : "sage"}>
                    Bab {idx + 1}
                  </Badge>
                  <span className="text-[11px] font-semibold text-playmu-navy/60">
                    {mod.challenges.length} Tantangan
                  </span>
                </div>
                <h3 className="mt-1 text-sm font-extrabold text-playmu-navy group-hover:underline">
                  {mod.title}
                </h3>
                {mod.description && (
                  <p className="mt-0.5 text-xs text-playmu-navy/70 line-clamp-2">
                    {mod.description}
                  </p>
                )}
              </div>
              <span className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-playmu-navy shrink-0">
                Baca
                <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </Link>
          ))
        )}
      </div>
    </Modal>
  );
}
