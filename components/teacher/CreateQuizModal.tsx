"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Trash2,
  CheckCircle2,
  Sparkles,
  Zap,
  Target,
  AlertCircle,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { createTeacherQuiz } from "@/actions/quiz-actions";
import { cn } from "@/lib/utils";
import type { GameMode, GateType, GradeLevel, QuizOption } from "@/types/database";

interface DraftQuestion {
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  points: number;
}

function createEmptyQuestion(): DraftQuestion {
  return {
    question: "",
    options: ["", "", "", ""],
    correctIndex: 0,
    explanation: "",
    points: 20,
  };
}

interface CreateQuizModalProps {
  open: boolean;
  onClose: () => void;
}

export default function CreateQuizModal({ open, onClose }: CreateQuizModalProps) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [gradeLevel, setGradeLevel] = useState<GradeLevel>("VII");
  const [gate, setGate] = useState<GateType>("al_islam");
  const [gameMode, setGameMode] = useState<GameMode>("siapa_tepat");
  const [motivation, setMotivation] = useState(
    "MasyaAllah, luar biasa semangat belajarmu! Teruslah berprestasi dan jadikan ilmu ini cahaya kebaikan."
  );
  const [questions, setQuestions] = useState<DraftQuestion[]>([
    createEmptyQuestion(),
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateQuestion = (index: number, patch: Partial<DraftQuestion>) => {
    setQuestions((prev) =>
      prev.map((q, i) => (i === index ? { ...q, ...patch } : q))
    );
  };

  const updateOption = (qIndex: number, optIndex: number, value: string) => {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qIndex) return q;
        const nextOpts = [...q.options] as [string, string, string, string];
        nextOpts[optIndex] = value;
        return { ...q, options: nextOpts };
      })
    );
  };

  const totalPoints = questions.reduce((sum, q) => sum + (Number(q.points) || 0), 0);

  const distributePointsEvenly = () => {
    if (questions.length === 0) return;
    const base = Math.floor(100 / questions.length);
    const remainder = 100 % questions.length;
    setQuestions((prev) =>
      prev.map((q, idx) => ({
        ...q,
        points: base + (idx < remainder ? 1 : 0),
      }))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError("Judul quiz wajib diisi.");
      return;
    }

    if (totalPoints > 100) {
      setError(
        `Total poin seluruh soal tidak boleh melebihi 100 (saat ini: ${totalPoints}). Gunakan tombol "Bagi Rata 100" atau sesuaikan poin tiap soal.`
      );
      return;
    }

    if (totalPoints <= 0) {
      setError("Total poin seluruh soal harus lebih dari 0.");
      return;
    }

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.question.trim()) {
        setError(`Pertanyaan soal #${i + 1} belum diisi.`);
        return;
      }
      if (q.options.some((o) => !o.trim())) {
        setError(`Seluruh 4 pilihan jawaban pada soal #${i + 1} wajib diisi.`);
        return;
      }
    }

    setLoading(true);
    try {
      const formattedQuestions = questions.map((q) => {
        const opts: QuizOption[] = q.options.map((text, idx) => ({
          id: ["a", "b", "c", "d"][idx],
          text: text.trim(),
          is_correct: idx === q.correctIndex,
          explanation:
            idx === q.correctIndex && q.explanation.trim()
              ? q.explanation.trim()
              : undefined,
        }));
        return {
          question: q.question.trim(),
          options: opts,
          points: q.points || 20,
        };
      });

      const res = await createTeacherQuiz({
        title: title.trim(),
        description: description.trim() || undefined,
        grade_level: gradeLevel,
        gate,
        game_mode: gameMode,
        motivation_message: motivation.trim(),
        questions: formattedQuestions,
      });

      if (!res.success) {
        setError(res.error ?? "Gagal membuat quiz.");
        setLoading(false);
        return;
      }

      // Reset form & tutup modal
      setTitle("");
      setDescription("");
      setQuestions([createEmptyQuestion()]);
      setLoading(false);
      onClose();
      router.refresh();
    } catch {
      setError("Terjadi gangguan koneksi. Coba lagi.");
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Buat Quiz Interaktif Baru"
      maxWidth="max-w-2xl"
    >
      <form
        onSubmit={handleSubmit}
        className="space-y-5 max-h-[75vh] overflow-y-auto pr-1"
      >
        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Info Dasar Quiz */}
        <div className="space-y-3 rounded-2xl border border-playmu-sky-light bg-playmu-cream/40 p-4">
          <div>
            <label className="mb-1 block text-xs font-bold text-playmu-navy">
              Judul Quiz *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Kuis Harian Akhlak Terpuji"
              required
              className="h-10 w-full rounded-xl border border-playmu-sky-light bg-white px-3 text-sm font-medium text-playmu-navy focus:border-playmu-navy focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-playmu-navy">
                Jenjang Kelas
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(["VII", "VIII", "IX"] as GradeLevel[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGradeLevel(g)}
                    className={cn(
                      "rounded-lg py-2 text-xs font-extrabold border transition-colors cursor-pointer",
                      gradeLevel === g
                        ? "bg-playmu-navy text-white border-playmu-navy"
                        : "bg-white text-playmu-navy/75 border-playmu-sky-light hover:border-playmu-navy/40"
                    )}
                  >
                    Kelas {g}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-playmu-navy">
                Gerbang / Kategori
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    { v: "al_islam", label: "Al-Islam" },
                    { v: "kemuhammadiyahan", label: "Kemuhammadiyahan" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.v}
                    type="button"
                    onClick={() => setGate(item.v)}
                    className={cn(
                      "rounded-lg py-2 px-2 text-xs font-extrabold border transition-colors cursor-pointer truncate",
                      gate === item.v
                        ? "bg-playmu-sage-dark text-white border-playmu-sage-dark"
                        : "bg-white text-playmu-navy/75 border-playmu-sky-light hover:border-playmu-navy/40"
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Pilihan Mode Quiz */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-playmu-navy">
              Pilih Mode Quiz
            </label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setGameMode("siapa_tepat")}
                className={cn(
                  "flex items-center gap-3 rounded-xl border-2 p-3 text-left transition-all cursor-pointer",
                  gameMode === "siapa_tepat"
                    ? "border-playmu-navy bg-playmu-sky-light/50"
                    : "border-playmu-sky-light bg-white hover:border-playmu-navy/30"
                )}
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-playmu-navy text-white">
                  <Target className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-extrabold text-playmu-navy">
                    Mode Siapa Tepat
                  </p>
                  <p className="text-[11px] text-playmu-navy/65">
                    Fokus ketelitian &amp; pemahaman materi
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setGameMode("siapa_cepat")}
                className={cn(
                  "flex items-center gap-3 rounded-xl border-2 p-3 text-left transition-all cursor-pointer",
                  gameMode === "siapa_cepat"
                    ? "border-playmu-gold-dark bg-amber-50"
                    : "border-playmu-sky-light bg-white hover:border-playmu-gold/60"
                )}
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-playmu-gold text-playmu-navy-dark">
                  <Zap className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-extrabold text-playmu-navy">
                    Mode Siapa Cepat
                  </p>
                  <p className="text-[11px] text-playmu-navy/65">
                    Tantangan timer cepat + bonus kecepatan
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* Kata-kata Motivasi / Apresiasi */}
          <div>
            <label className="mb-1 block text-xs font-bold text-playmu-navy">
              Kata-kata Motivasi / Apresiasi untuk Siswa
            </label>
            <textarea
              rows={2}
              value={motivation}
              onChange={(e) => setMotivation(e.target.value)}
              placeholder="Tulis pesan penyemangat yang akan muncul setelah siswa selesai mengerjakan quiz..."
              className="w-full rounded-xl border border-playmu-sky-light bg-white p-3 text-xs font-medium text-playmu-navy focus:border-playmu-navy focus:outline-none"
            />
          </div>
        </div>

        {/* Daftar Soal Quiz */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-extrabold text-playmu-navy">
                Daftar Soal ({questions.length} Soal)
              </h3>
              <span
                className={cn(
                  "rounded-full px-2.5 py-0.5 text-[11px] font-extrabold",
                  totalPoints === 100
                    ? "bg-playmu-sage-soft text-playmu-sage-dark"
                    : totalPoints > 100
                      ? "bg-red-100 text-red-700"
                      : "bg-amber-100 text-amber-800"
                )}
              >
                Total Poin: {totalPoints}/100
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {totalPoints !== 100 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={distributePointsEvenly}
                >
                  Bagi Rata 100
                </Button>
              )}
              <Button
                type="button"
                variant="sky"
                size="sm"
                onClick={() =>
                  setQuestions((prev) => [...prev, createEmptyQuestion()])
                }
              >
                <Plus className="h-4 w-4" />
                Tambah Soal
              </Button>
            </div>
          </div>

          {totalPoints > 100 && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
              Total poin melebihi 100 ({totalPoints}/100). Kurangi poin per soal atau klik &ldquo;Bagi Rata 100&rdquo;.
            </p>
          )}

          {questions.map((q, qIdx) => (
            <div
              key={qIdx}
              className="space-y-3 rounded-2xl border border-playmu-cream-dark bg-white p-4 shadow-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-playmu-navy">
                  Soal #{qIdx + 1}
                </span>
                <div className="flex items-center gap-2">
                  <label className="text-[11px] font-semibold text-playmu-navy/70">
                    Poin:
                    <input
                      type="number"
                      min={1}
                      max={100}
                      step={1}
                      value={q.points}
                      onChange={(e) =>
                        updateQuestion(qIdx, {
                          points: Math.max(1, Math.min(100, Number(e.target.value) || 1)),
                        })
                      }
                      className="ml-1.5 w-14 rounded-lg border border-playmu-sky-light px-2 py-0.5 text-center text-xs font-bold"
                    />
                  </label>
                  {questions.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setQuestions((prev) =>
                          prev.filter((_, idx) => idx !== qIdx)
                        )
                      }
                      className="rounded-lg p-1 text-red-500 hover:bg-red-50 cursor-pointer"
                      title="Hapus soal ini"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              <textarea
                rows={2}
                value={q.question}
                onChange={(e) =>
                  updateQuestion(qIdx, { question: e.target.value })
                }
                placeholder="Tuliskan pertanyaan di sini..."
                required
                className="w-full rounded-xl border border-playmu-sky-light bg-playmu-cream/25 p-2.5 text-sm font-medium text-playmu-navy focus:border-playmu-navy focus:bg-white focus:outline-none"
              />

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {q.options.map((optText, optIdx) => {
                  const isCorrect = q.correctIndex === optIdx;
                  const letter = ["A", "B", "C", "D"][optIdx];
                  return (
                    <div
                      key={optIdx}
                      className={cn(
                        "flex items-center gap-2 rounded-xl border p-2 transition-colors",
                        isCorrect
                          ? "border-playmu-sage-dark bg-playmu-sage-soft/40"
                          : "border-playmu-sky-light bg-white"
                      )}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          updateQuestion(qIdx, { correctIndex: optIdx })
                        }
                        title="Tandai sebagai jawaban benar"
                        className={cn(
                          "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold transition-colors cursor-pointer",
                          isCorrect
                            ? "bg-playmu-sage-dark text-white"
                            : "bg-playmu-sky-light/60 text-playmu-navy/70 hover:bg-playmu-sky"
                        )}
                      >
                        {isCorrect ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : (
                          letter
                        )}
                      </button>
                      <input
                        type="text"
                        value={optText}
                        onChange={(e) =>
                          updateOption(qIdx, optIdx, e.target.value)
                        }
                        placeholder={`Pilihan ${letter}`}
                        required
                        className="w-full bg-transparent text-xs font-medium text-playmu-navy focus:outline-none"
                      />
                    </div>
                  );
                })}
              </div>

              <input
                type="text"
                value={q.explanation}
                onChange={(e) =>
                  updateQuestion(qIdx, { explanation: e.target.value })
                }
                placeholder="Pembahasan / hikmah singkat (opsional)"
                className="h-9 w-full rounded-xl border border-playmu-sky-light/70 bg-playmu-cream/20 px-3 text-xs text-playmu-navy placeholder:text-playmu-navy/40 focus:border-playmu-navy focus:bg-white focus:outline-none"
              />
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 border-t border-playmu-sky-light/50 pt-3">
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" variant="gold" size="md" loading={loading}>
            <Sparkles className="h-4 w-4" />
            <span>Terbitkan Quiz</span>
          </Button>
        </div>
      </form>
    </Modal>
  );
}
