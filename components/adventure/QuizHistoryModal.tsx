"use client";

import Link from "next/link";
import { CheckCircle2, RotateCcw, XCircle, Trophy } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import type {
  ModuleWithChallenges,
  SubmissionSummary,
} from "@/actions/adventure-actions";

interface QuizHistoryModalProps {
  open: boolean;
  onClose: () => void;
  modules: ModuleWithChallenges[];
  submissions: SubmissionSummary[];
}

export function QuizHistoryModal({
  open,
  onClose,
  modules,
  submissions,
}: QuizHistoryModalProps) {
  // Petakan challengeId -> info tantangan & modul induknya
  const challengeMap = new Map<
    string,
    { question: string; moduleTitle: string; gate: string; grade: string; type: string }
  >();
  for (const mod of modules) {
    for (const ch of mod.challenges) {
      challengeMap.set(ch.id, {
        question: ch.question,
        moduleTitle: mod.title,
        gate: mod.gate === "kemuhammadiyahan" ? "Kemuhammadiyahan" : "Al-Islam",
        grade: mod.grade_level,
        type:
          ch.challenge_type === "mystery_chest"
            ? "Peti Misteri"
            : ch.challenge_type === "case_card"
              ? "Kartu Kasus"
              : "Kuis",
      });
    }
  }

  // Ambil submisi terbaru per challenge_id
  const latestByChallenge = new Map<string, SubmissionSummary>();
  for (const sub of submissions) {
    if (!latestByChallenge.has(sub.challenge_id)) {
      latestByChallenge.set(sub.challenge_id, sub);
    }
  }
  const historyList = Array.from(latestByChallenge.values());

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Quiz & Tantangan yang Diikuti"
      maxWidth="max-w-xl"
    >
      <div className="space-y-3 max-h-[65vh] overflow-y-auto pr-1">
        {historyList.length === 0 ? (
          <div className="rounded-xl border border-dashed border-playmu-navy/20 bg-playmu-cream/40 p-6 text-center text-sm text-playmu-navy/65">
            Kamu belum mengikuti kuis atau tantangan apa pun. Ayo mulai misi pertamamu di peta!
          </div>
        ) : (
          historyList.map((sub) => {
            const info = challengeMap.get(sub.challenge_id);
            if (!info) return null;

            return (
              <div
                key={sub.challenge_id}
                className="flex flex-col gap-2.5 rounded-xl border border-playmu-cream-dark bg-playmu-cream/30 p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                      sub.is_correct
                        ? "bg-playmu-sage-dark text-white"
                        : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {sub.is_correct ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : (
                      <XCircle className="h-5 w-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant={sub.is_correct ? "success" : "gold"}>
                        {sub.is_correct ? "Selesai" : "Perlu Diulang"}
                      </Badge>
                      <span className="text-[11px] font-semibold text-playmu-navy/60">
                        Kelas {info.grade} &bull; {info.gate} &bull; {info.type}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-bold text-playmu-navy line-clamp-1">
                      {info.question}
                    </p>
                    <div className="mt-0.5 flex items-center gap-3 text-[11px] text-playmu-navy/65">
                      <span className="truncate">{info.moduleTitle}</span>
                      <span className="inline-flex items-center gap-1 font-bold text-playmu-gold-dark shrink-0">
                        <Trophy className="h-3 w-3" />+{sub.earned_points} Poin
                      </span>
                    </div>
                  </div>
                </div>

                <Link
                  href={`/adventure/challenge/${sub.challenge_id}`}
                  onClick={onClose}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-playmu-navy/20 bg-white px-3 py-1.5 text-xs font-bold text-playmu-navy hover:bg-playmu-sky-light/50 transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Tinjau Ulang
                </Link>
              </div>
            );
          })
        )}
      </div>
    </Modal>
  );
}
