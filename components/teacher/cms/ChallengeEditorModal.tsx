"use client";

import { useState, useTransition } from "react";
import { Save, Plus, Trash2, Sparkles } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { createChallenge, updateChallenge } from "@/actions/cms-actions";
import type { Challenge, ChallengeType, GameMode, QuizOption } from "@/types/database";

/* ------------------------------------------------------------------ */
/*  Appreciation presets                                                */
/* ------------------------------------------------------------------ */

const APPRECIATION_PRESETS: { label: string; text: string }[] = [
  {
    label: "🌟 Pesan Ketekunan",
    text: "Alhamdulillah, ketekunanmu membuahkan hasil! Terus belajar dan berjuang, insya Allah ilmu yang kamu peroleh akan menjadi cahaya di dunia dan akhirat.",
  },
  {
    label: "📜 Pesan KH Ahmad Dahlan",
    text: '"Menjadi manusia itu harus mempunyai hati nurani, karena itu hidupkanlah hati nuranimu!" — KH Ahmad Dahlan. Semangat belajarmu luar biasa!',
  },
  {
    label: "🤲 Pesan Akhlak Karimah",
    text: "Barakallahu fiik! Sikap gigih dan pantang menyerahmu mencerminkan akhlak karimah seorang pembelajar sejati. Semoga ilmu ini bermanfaat bagi sesama.",
  },
  {
    label: "🌙 Pesan Ramadhan",
    text: "Masyaallah, semangat belajarmu secerah bulan purnama! Teruslah menuntut ilmu sebagai bekal akhiratmu. Barakallahu fiik!",
  },
  {
    label: "🏆 Pesan Juara",
    text: "Tabaarakallah! Kamu telah menunjukkan kemampuan luar biasa. Jadilah teladan bagi teman-temanmu dalam semangat menuntut ilmu!",
  },
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

interface ChallengeEditorModalProps {
  moduleId: string;
  editData?: Challenge;
  onClose: () => void;
  onSaved: () => void;
}

function newOption(): QuizOption {
  return {
    id: crypto.randomUUID(),
    text: "",
    is_correct: false,
  };
}

export default function ChallengeEditorModal({
  moduleId,
  editData,
  onClose,
  onSaved,
}: ChallengeEditorModalProps) {
  const isEdit = !!editData;
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // Parse existing options
  const existingOptions = editData?.options
    ? (editData.options as unknown as QuizOption[])
    : [newOption(), newOption(), newOption(), newOption()];

  // Form state
  const [challengeType, setChallengeType] = useState<ChallengeType>(
    (editData?.challenge_type as ChallengeType) ?? "quiz"
  );
  const [gameMode, setGameMode] = useState<GameMode>(
    (editData?.game_mode as GameMode) ?? "siapa_cepat"
  );
  const [question, setQuestion] = useState(editData?.question ?? "");
  const [options, setOptions] = useState<QuizOption[]>(existingOptions);
  const [hintText, setHintText] = useState(editData?.hint_text ?? "");
  const [appreciationMsg, setAppreciationMsg] = useState(
    editData?.appreciation_message ?? ""
  );
  const [pointsReward, setPointsReward] = useState(editData?.points_reward ?? 10);
  const [xpReward, setXpReward] = useState(editData?.xp_reward ?? 15);

  /* Option helpers */
  const updateOption = (idx: number, patch: Partial<QuizOption>) => {
    setOptions((prev) =>
      prev.map((o, i) => (i === idx ? { ...o, ...patch } : o))
    );
  };

  const setCorrectOption = (idx: number) => {
    setOptions((prev) =>
      prev.map((o, i) => ({ ...o, is_correct: i === idx }))
    );
  };

  const addOption = () => {
    if (options.length >= 6) return;
    setOptions((prev) => [...prev, newOption()]);
  };

  const removeOption = (idx: number) => {
    if (options.length <= 2) return;
    setOptions((prev) => prev.filter((_, i) => i !== idx));
  };

  /* Save */
  const handleSave = () => {
    if (!question.trim()) {
      setError("Pertanyaan wajib diisi.");
      return;
    }
    if (options.some((o) => !o.text.trim())) {
      setError("Semua opsi jawaban harus diisi.");
      return;
    }
    if (!options.some((o) => o.is_correct)) {
      setError("Tandai minimal satu jawaban yang benar.");
      return;
    }
    setError(null);

    startTransition(async () => {
      const payload = {
        module_id: moduleId,
        challenge_type: challengeType,
        game_mode: gameMode,
        question,
        options,
        hint_text: hintText || undefined,
        appreciation_message: appreciationMsg || undefined,
        points_reward: pointsReward,
        xp_reward: xpReward,
      };

      const res = isEdit
        ? await updateChallenge(editData!.id, payload)
        : await createChallenge(payload);

      if (!res.success) {
        setError(res.error ?? "Gagal menyimpan soal.");
        return;
      }
      onSaved();
    });
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={isEdit ? "Edit Soal" : "Tambah Soal Baru"}
      maxWidth="max-w-2xl"
    >
      <div className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* ── Challenge Type ──────────────────────────── */}
        <div>
          <label className="mb-1.5 block text-xs font-bold text-playmu-navy/70 uppercase tracking-wider">
            Tipe Tantangan
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { value: "quiz", label: "📝 Kuis PG" },
                { value: "mystery_chest", label: "🎁 Mystery Chest" },
                { value: "case_card", label: "📋 Case Card" },
              ] as { value: ChallengeType; label: string }[]
            ).map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => setChallengeType(t.value)}
                className={`rounded-xl border-2 py-2 text-xs font-bold transition-colors cursor-pointer ${
                  challengeType === t.value
                    ? "border-playmu-navy bg-playmu-navy text-white"
                    : "border-playmu-sky-light bg-white text-playmu-navy/70 hover:border-playmu-navy/40"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── Game Mode Toggle ────────────────────────── */}
        <div>
          <label className="mb-1.5 block text-xs font-bold text-playmu-navy/70 uppercase tracking-wider">
            Mode Permainan
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setGameMode("siapa_cepat")}
              className={`rounded-xl border-2 py-2.5 text-sm font-bold transition-colors cursor-pointer ${
                gameMode === "siapa_cepat"
                  ? "border-orange-500 bg-orange-50 text-orange-700"
                  : "border-playmu-sky-light bg-white text-playmu-navy/70 hover:border-orange-300"
              }`}
            >
              ⚡ Siapa Cepat
            </button>
            <button
              type="button"
              onClick={() => setGameMode("siapa_tepat")}
              className={`rounded-xl border-2 py-2.5 text-sm font-bold transition-colors cursor-pointer ${
                gameMode === "siapa_tepat"
                  ? "border-blue-500 bg-blue-50 text-blue-700"
                  : "border-playmu-sky-light bg-white text-playmu-navy/70 hover:border-blue-300"
              }`}
            >
              🎯 Siapa Tepat
            </button>
          </div>
        </div>

        {/* ── Question ────────────────────────────────── */}
        <div>
          <label className="mb-1 block text-sm font-bold text-playmu-navy">
            Pertanyaan
          </label>
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            rows={3}
            placeholder="Tulis pertanyaan di sini..."
            className="w-full rounded-xl border-2 border-playmu-sky-light bg-playmu-cream/40 px-3.5 py-3 text-sm font-medium text-playmu-navy placeholder:text-playmu-navy/40 focus:border-playmu-navy focus:bg-white focus:outline-none resize-y"
          />
        </div>

        {/* ── Options ─────────────────────────────────── */}
        <div>
          <label className="mb-1.5 block text-sm font-bold text-playmu-navy">
            Opsi Jawaban
          </label>
          <div className="space-y-2">
            {options.map((opt, idx) => (
              <div key={opt.id} className="flex items-center gap-2">
                {/* Radio: correct answer */}
                <button
                  type="button"
                  onClick={() => setCorrectOption(idx)}
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition-colors cursor-pointer ${
                    opt.is_correct
                      ? "border-emerald-500 bg-emerald-500 text-white"
                      : "border-playmu-navy/30 bg-white text-transparent hover:border-emerald-400"
                  }`}
                  title="Tandai sebagai jawaban benar"
                >
                  ✓
                </button>
                {/* Text input */}
                <input
                  type="text"
                  value={opt.text}
                  onChange={(e) => updateOption(idx, { text: e.target.value })}
                  placeholder={`Opsi ${String.fromCharCode(65 + idx)}`}
                  className="h-10 flex-1 rounded-xl border-2 border-playmu-sky-light bg-playmu-cream/40 px-3 text-sm font-medium text-playmu-navy placeholder:text-playmu-navy/40 focus:border-playmu-navy focus:bg-white focus:outline-none"
                />
                {/* Delete option */}
                {options.length > 2 && (
                  <button
                    type="button"
                    onClick={() => removeOption(idx)}
                    className="rounded-lg p-1 text-red-400 hover:text-red-600 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
          {options.length < 6 && (
            <button
              type="button"
              onClick={addOption}
              className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-playmu-navy/60 hover:text-playmu-navy transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Tambah opsi
            </button>
          )}
        </div>

        {/* ── Hint Text (for Siapa Tepat) ─────────────── */}
        {gameMode === "siapa_tepat" && (
          <div>
            <label className="mb-1 block text-sm font-bold text-playmu-navy">
              Petunjuk Hikmah (hint_text)
            </label>
            <textarea
              value={hintText}
              onChange={(e) => setHintText(e.target.value)}
              rows={2}
              placeholder="Petunjuk untuk siswa saat menjawab salah..."
              className="w-full rounded-xl border-2 border-playmu-sky-light bg-playmu-cream/40 px-3.5 py-3 text-sm font-medium text-playmu-navy placeholder:text-playmu-navy/40 focus:border-playmu-navy focus:bg-white focus:outline-none resize-y"
            />
          </div>
        )}

        {/* ── Points & XP ─────────────────────────────── */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-sm font-bold text-playmu-navy">
              Bobot Poin
            </label>
            <input
              type="number"
              min={1}
              value={pointsReward}
              onChange={(e) => setPointsReward(Number(e.target.value))}
              className="h-11 w-full rounded-xl border-2 border-playmu-sky-light bg-playmu-cream/40 px-3.5 text-sm font-medium text-playmu-navy focus:border-playmu-navy focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-bold text-playmu-navy">
              Bobot XP
            </label>
            <input
              type="number"
              min={1}
              value={xpReward}
              onChange={(e) => setXpReward(Number(e.target.value))}
              className="h-11 w-full rounded-xl border-2 border-playmu-sky-light bg-playmu-cream/40 px-3.5 text-sm font-medium text-playmu-navy focus:border-playmu-navy focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* ── Appreciation Message + Presets ───────────── */}
        <div>
          <label className="mb-1 block text-sm font-bold text-playmu-navy">
            Pesan Apresiasi (opsional)
          </label>
          <textarea
            value={appreciationMsg}
            onChange={(e) => setAppreciationMsg(e.target.value)}
            rows={2}
            placeholder="Pesan motivasi untuk siswa setelah menyelesaikan tantangan..."
            className="w-full rounded-xl border-2 border-playmu-sky-light bg-playmu-cream/40 px-3.5 py-3 text-sm font-medium text-playmu-navy placeholder:text-playmu-navy/40 focus:border-playmu-navy focus:bg-white focus:outline-none resize-y"
          />
          {/* Preset buttons */}
          <div className="mt-2 flex flex-wrap gap-1.5">
            <span className="flex items-center gap-1 text-[11px] font-bold text-playmu-navy/50">
              <Sparkles className="h-3 w-3" />
              Preset:
            </span>
            {APPRECIATION_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setAppreciationMsg(preset.text)}
                className="rounded-lg bg-playmu-cream border border-playmu-sky-light px-2.5 py-1 text-[11px] font-semibold text-playmu-navy/70 hover:bg-playmu-sky-light hover:text-playmu-navy transition-colors cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── Save ────────────────────────────────────── */}
        <Button
          variant="navy"
          size="lg"
          block
          loading={isPending}
          onClick={handleSave}
        >
          <Save className="h-5 w-5" />
          {isEdit ? "Simpan Perubahan" : "Tambah Soal"}
        </Button>
      </div>
    </Modal>
  );
}
