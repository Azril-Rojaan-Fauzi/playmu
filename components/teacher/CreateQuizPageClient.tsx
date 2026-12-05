"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Plus,
  Sparkles,
  Sun,
  Target,
  Trash2,
  Trees,
  Waves,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { ArabesquePattern } from "@/components/decorations/ArabesquePattern";
import { TeacherHeader } from "@/components/layout/TeacherHeader";
import { signOutTeacher } from "@/actions/auth-actions";
import { createTeacherQuiz } from "@/actions/quiz-actions";
import { cn } from "@/lib/utils";
import type {
  GameMode,
  GateType,
  GradeLevel,
  QuizOption,
  Teacher,
} from "@/types/database";
import type { QuizMapTheme } from "@/types/quiz";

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

interface CreateQuizPageClientProps {
  teacher: Teacher;
}

export default function CreateQuizPageClient({
  teacher,
}: CreateQuizPageClientProps) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [gradeLevel, setGradeLevel] = useState<GradeLevel>("VII");
  const [gate, setGate] = useState<GateType>("al_islam");
  const [gameMode, setGameMode] = useState<GameMode>("siapa_tepat");
  const [mapTheme, setMapTheme] = useState<QuizMapTheme>("hutan");

  // Pengaturan waktu global di bagian atas
  // Mode siapa_tepat -> COT dalam menit (0 = tanpa batas)
  const [cotMinutes, setCotMinutes] = useState<number>(10);
  // Mode siapa_cepat -> waktu per soal (detik atau menit)
  const [perQuestionTime, setPerQuestionTime] = useState<number>(15);
  const [perQuestionUnit, setPerQuestionUnit] = useState<"seconds" | "minutes">(
    "seconds"
  );

  const [motivation, setMotivation] = useState(
    "MasyaAllah, luar biasa semangat belajarmu! Teruslah berprestasi dan jadikan ilmu ini cahaya kebaikan."
  );
  const [questions, setQuestions] = useState<DraftQuestion[]>([
    createEmptyQuestion(),
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totalPoints = questions.reduce(
    (sum, q) => sum + (Number(q.points) || 0),
    0
  );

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

  const handleSignOut = async () => {
    await signOutTeacher();
    router.push("/");
    router.refresh();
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

    if (gameMode === "siapa_cepat" && perQuestionTime <= 0) {
      setError("Waktu per soal pada mode Siapa Cepat harus lebih dari 0.");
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

    const timeLimitSeconds =
      gameMode === "siapa_tepat"
        ? cotMinutes > 0
          ? Math.round(cotMinutes * 60)
          : null
        : perQuestionUnit === "minutes"
          ? Math.max(5, Math.round(perQuestionTime * 60))
          : Math.max(5, Math.round(perQuestionTime));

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
        time_limit_seconds: timeLimitSeconds,
        map_theme: mapTheme,
        motivation_message: motivation.trim(),
        questions: formattedQuestions,
      });

      if (!res.success || !res.data) {
        setError(res.error ?? "Gagal membuat quiz.");
        setLoading(false);
        return;
      }

      router.push(`/teacher/quiz/${res.data.id}`);
      router.refresh();
    } catch {
      setError("Terjadi kesalahan saat menyimpan quiz.");
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-playmu-cream text-playmu-navy">
      <ArabesquePattern className="fixed inset-0 h-full w-full text-playmu-navy opacity-[0.06]" />
      <TeacherHeader teacherName={teacher.full_name} onSignOut={handleSignOut} />

      <main className="relative z-10 mx-auto max-w-4xl px-4 py-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/teacher/dashboard"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-playmu-navy/75 hover:text-playmu-navy transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Dashboard
          </Link>
        </div>

        <div>
          <h1 className="text-2xl font-extrabold text-playmu-navy sm:text-3xl">
            Buat Quiz Baru
          </h1>
          <p className="mt-1 text-sm text-playmu-navy/70">
            Atur informasi quiz, mode permainan, batas waktu, serta daftar soal untuk siswa.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Informasi Dasar Quiz */}
          <Card variant="white">
            <CardHeader>
              <CardTitle className="text-base">1. Informasi Dasar Quiz</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-bold text-playmu-navy">
                  Judul Quiz *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Kuis Akhlak Mulia & Sejarah Muhammadiyah"
                  required
                  className="w-full rounded-xl border border-playmu-sky-light px-3.5 py-2.5 text-sm font-medium text-playmu-navy focus:border-playmu-navy focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-playmu-navy">
                    Jenjang Kelas
                  </label>
                  <select
                    value={gradeLevel}
                    onChange={(e) => setGradeLevel(e.target.value as GradeLevel)}
                    className="w-full rounded-xl border border-playmu-sky-light bg-white px-3.5 py-2.5 text-sm font-semibold text-playmu-navy focus:border-playmu-navy focus:outline-none"
                  >
                    <option value="VII">Kelas VII</option>
                    <option value="VIII">Kelas VIII</option>
                    <option value="IX">Kelas IX</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-playmu-navy">
                    Gerbang Materi
                  </label>
                  <select
                    value={gate}
                    onChange={(e) => setGate(e.target.value as GateType)}
                    className="w-full rounded-xl border border-playmu-sky-light bg-white px-3.5 py-2.5 text-sm font-semibold text-playmu-navy focus:border-playmu-navy focus:outline-none"
                  >
                    <option value="al_islam">Al-Islam</option>
                    <option value="kemuhammadiyahan">
                      Kemuhammadiyahan
                    </option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-playmu-navy">
                  Deskripsi Singkat (Opsional)
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Catatan singkat materi yang diujikan..."
                  className="w-full rounded-xl border border-playmu-sky-light px-3.5 py-2 text-sm font-medium text-playmu-navy focus:border-playmu-navy focus:outline-none"
                />
              </div>
            </CardContent>
          </Card>

          {/* Mode Quiz & Pengaturan Waktu */}
          <Card variant="white">
            <CardHeader>
              <CardTitle className="text-base">
                2. Mode Permainan &amp; Pengaturan Waktu
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setGameMode("siapa_tepat")}
                  className={cn(
                    "flex items-start gap-3 rounded-2xl border-2 p-4 text-left transition-all cursor-pointer",
                    gameMode === "siapa_tepat"
                      ? "border-playmu-sage-dark bg-playmu-sage-soft/50 shadow-xs"
                      : "border-playmu-cream-dark bg-white hover:border-playmu-sky"
                  )}
                >
                  <Target className="mt-0.5 h-5 w-5 shrink-0 text-playmu-sage-dark" />
                  <div>
                    <p className="text-sm font-extrabold text-playmu-navy">
                      Mode Siapa Tepat
                    </p>
                    <p className="mt-0.5 text-xs text-playmu-navy/75">
                      Murid wajib menemukan jawaban yang benar untuk lanjut ke soal berikutnya. Peringkat diurutkan dari jumlah salah paling sedikit.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setGameMode("siapa_cepat")}
                  className={cn(
                    "flex items-start gap-3 rounded-2xl border-2 p-4 text-left transition-all cursor-pointer",
                    gameMode === "siapa_cepat"
                      ? "border-playmu-gold-dark bg-playmu-gold/15 shadow-xs"
                      : "border-playmu-cream-dark bg-white hover:border-playmu-sky"
                  )}
                >
                  <Zap className="mt-0.5 h-5 w-5 shrink-0 text-playmu-gold-dark" />
                  <div>
                    <p className="text-sm font-extrabold text-playmu-navy">
                      Mode Siapa Cepat
                    </p>
                    <p className="mt-0.5 text-xs text-playmu-navy/75">
                      Murid tetap lanjut meski salah. Peringkat menampilkan nilai terbesar dan waktu penyelesaian tercepat.
                    </p>
                  </div>
                </button>
              </div>

              {/* Tema Peta Petualangan */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-playmu-navy">
                  Tema Peta Petualangan Quiz
                </label>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {[
                    {
                      id: "hutan" as QuizMapTheme,
                      label: "Hutan & Desa Hijau",
                      desc: "Rumput hijau, pepohonan, masjid, & jalan berkelok",
                      Icon: Trees,
                      activeClass:
                        "border-emerald-600 bg-emerald-50 text-emerald-900",
                      iconClass: "text-emerald-600",
                    },
                    {
                      id: "laut" as QuizMapTheme,
                      label: "Laut & Kepulauan",
                      desc: "Lautan biru, pulau pasir, perahu, & jembatan",
                      Icon: Waves,
                      activeClass: "border-sky-600 bg-sky-50 text-sky-900",
                      iconClass: "text-sky-600",
                    },
                    {
                      id: "gurun" as QuizMapTheme,
                      label: "Gurun Pasir & Oasis",
                      desc: "Bukit pasir keemasan, kurma, & tenda kafilah",
                      Icon: Sun,
                      activeClass:
                        "border-amber-600 bg-amber-50 text-amber-900",
                      iconClass: "text-amber-600",
                    },
                  ].map((item) => {
                    const active = mapTheme === item.id;
                    const Icon = item.Icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setMapTheme(item.id)}
                        className={cn(
                          "flex items-start gap-3 rounded-2xl border-2 p-3 text-left transition-all cursor-pointer",
                          active
                            ? `${item.activeClass} shadow-xs`
                            : "border-playmu-cream-dark bg-white hover:border-playmu-sky"
                        )}
                      >
                        <Icon
                          className={cn("mt-0.5 h-5 w-5 shrink-0", item.iconClass)}
                        />
                        <div>
                          <p className="text-xs font-extrabold text-playmu-navy">
                            {item.label}
                          </p>
                          <p className="mt-0.5 text-[11px] text-playmu-navy/70 leading-snug">
                            {item.desc}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Pengaturan Waktu Global sesuai Mode */}
              <div className="rounded-2xl border border-playmu-sky-light bg-playmu-cream/40 p-4">
                {gameMode === "siapa_tepat" ? (
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-0.5">
                      <label className="flex items-center gap-1.5 text-xs font-extrabold text-playmu-navy">
                        <Clock className="h-4 w-4 text-playmu-sage-dark" />
                        <span>Batas Waktu Quiz / COT (Menit)</span>
                      </label>
                      <p className="text-[11px] text-playmu-navy/70">
                        Total waktu pengerjaan seluruh quiz (isi 0 jika tanpa batas waktu COT).
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={0}
                        max={180}
                        value={cotMinutes}
                        onChange={(e) =>
                          setCotMinutes(Math.max(0, Number(e.target.value) || 0))
                        }
                        className="w-24 rounded-xl border border-playmu-sky-light bg-white px-3 py-2 text-center text-sm font-bold text-playmu-navy focus:border-playmu-navy focus:outline-none"
                      />
                      <span className="text-xs font-bold text-playmu-navy/75">
                        Menit
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-0.5">
                      <label className="flex items-center gap-1.5 text-xs font-extrabold text-playmu-navy">
                        <Clock className="h-4 w-4 text-playmu-gold-dark" />
                        <span>Waktu Pengerjaan per Soal</span>
                      </label>
                      <p className="text-[11px] text-playmu-navy/70">
                        Berlaku otomatis untuk setiap soal (pilih satuan detik atau menit).
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={1}
                        max={perQuestionUnit === "minutes" ? 30 : 600}
                        value={perQuestionTime}
                        onChange={(e) =>
                          setPerQuestionTime(
                            Math.max(1, Number(e.target.value) || 1)
                          )
                        }
                        className="w-24 rounded-xl border border-playmu-sky-light bg-white px-3 py-2 text-center text-sm font-bold text-playmu-navy focus:border-playmu-navy focus:outline-none"
                      />
                      <select
                        value={perQuestionUnit}
                        onChange={(e) =>
                          setPerQuestionUnit(
                            e.target.value as "seconds" | "minutes"
                          )
                        }
                        className="rounded-xl border border-playmu-sky-light bg-white px-3 py-2 text-xs font-bold text-playmu-navy focus:border-playmu-navy focus:outline-none"
                      >
                        <option value="seconds">Detik</option>
                        <option value="minutes">Menit</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>

              {/* Kata Motivasi / Apresiasi */}
              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs font-bold text-playmu-navy">
                  <Sparkles className="h-3.5 w-3.5 text-playmu-gold-dark" />
                  Kata Motivasi / Apresiasi untuk Siswa
                </label>
                <textarea
                  rows={2}
                  value={motivation}
                  onChange={(e) => setMotivation(e.target.value)}
                  placeholder="Tulis kalimat semangat atau apresiasi yang muncul setelah siswa menyelesaikan quiz..."
                  className="w-full rounded-xl border border-playmu-sky-light px-3.5 py-2 text-sm text-playmu-navy focus:border-playmu-navy focus:outline-none"
                />
              </div>
            </CardContent>
          </Card>

          {/* Daftar Soal Quiz */}
          <Card variant="white">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle className="text-base">
                    3. Daftar Soal ({questions.length} Soal)
                  </CardTitle>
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
            </CardHeader>

            <CardContent className="space-y-4">
              {totalPoints > 100 && (
                <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                  Total poin melebihi 100 ({totalPoints}/100). Kurangi poin per soal atau klik &ldquo;Bagi Rata 100&rdquo;.
                </p>
              )}

              {questions.map((q, qIdx) => (
                <div
                  key={qIdx}
                  className="space-y-3 rounded-2xl border border-playmu-cream-dark bg-playmu-cream/20 p-4"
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
                              points: Math.max(
                                1,
                                Math.min(100, Number(e.target.value) || 1)
                              ),
                            })
                          }
                          className="ml-1.5 w-16 rounded-lg border border-playmu-sky-light bg-white px-2 py-0.5 text-center text-xs font-bold"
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
                    className="w-full rounded-xl border border-playmu-sky-light bg-white p-2.5 text-sm font-medium text-playmu-navy focus:border-playmu-navy focus:outline-none"
                  />

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {q.options.map((optText, optIdx) => {
                      const isCorrect = q.correctIndex === optIdx;
                      const letter = ["A", "B", "C", "D"][optIdx];
                      return (
                        <div
                          key={optIdx}
                          className={cn(
                            "flex items-center gap-2 rounded-xl border px-2.5 py-2 transition-colors",
                            isCorrect
                              ? "border-playmu-sage-dark bg-playmu-sage-soft/50"
                              : "border-playmu-sky-light bg-white"
                          )}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              updateQuestion(qIdx, { correctIndex: optIdx })
                            }
                            className={cn(
                              "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold transition-colors cursor-pointer",
                              isCorrect
                                ? "bg-playmu-sage-dark text-white"
                                : "bg-playmu-cream text-playmu-navy/70 hover:bg-playmu-sky-light"
                            )}
                            title="Tandai sebagai jawaban benar"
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
                    placeholder="Penjelasan / hikmah jawaban benar (opsional)"
                    className="w-full rounded-xl border border-playmu-cream-dark bg-white px-3 py-1.5 text-xs text-playmu-navy/85 focus:border-playmu-navy focus:outline-none"
                  />
                </div>
              ))}

              {/* Tombol Tambah Soal di bawah daftar soal agar tidak perlu scroll ke atas */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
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

                {totalPoints !== 100 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={distributePointsEvenly}
                  >
                    Bagi Rata 100 (Saat ini: {totalPoints}/100)
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Footer Submit */}
          <div className="flex flex-wrap items-center justify-end gap-3 pb-8">
            <Link href="/teacher/dashboard">
              <Button type="button" variant="outline" disabled={loading}>
                Batal
              </Button>
            </Link>
            <Button type="submit" variant="gold" loading={loading}>
              Simpan &amp; Terbitkan Quiz
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}
