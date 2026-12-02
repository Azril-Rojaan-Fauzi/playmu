"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Copy,
  Check,
  Crown,
  Download,
  HeartHandshake,
  Radio,
  Target,
  Trophy,
  Users,
  Zap,
  Clock,
  HelpCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ArabesquePattern } from "@/components/decorations/ArabesquePattern";
import { TeacherHeader } from "@/components/layout/TeacherHeader";
import { signOutTeacher } from "@/actions/auth-actions";
import type { Teacher } from "@/types/database";
import type {
  TeacherQuiz,
  TeacherQuizAttempt,
  TeacherQuizQuestion,
} from "@/types/quiz";

interface QuizDetailClientProps {
  teacher: Teacher;
  quiz: TeacherQuiz;
  questions: TeacherQuizQuestion[];
  initialAttempts: TeacherQuizAttempt[];
}

function escapeCsv(val: string | number): string {
  const s = String(val ?? "");
  return s.includes(",") || s.includes('"') || s.includes("\n")
    ? `"${s.replace(/"/g, '""')}"`
    : s;
}

function getAttemptWrongCount(a: TeacherQuizAttempt): number {
  if (typeof a.wrong_count === "number") return a.wrong_count;
  if (Array.isArray(a.answers) && a.answers.length > 0) {
    return a.answers.reduce(
      (sum, item) => sum + (item.wrong_attempts ?? (item.is_correct ? 0 : 1)),
      0
    );
  }
  return Math.max(0, a.total_questions - a.correct_count);
}

function formatDurationMinutes(seconds: number): string {
  const mins = seconds / 60;
  return `${mins.toFixed(2)} menit`;
}

export default function QuizDetailClient({
  teacher,
  quiz,
  questions,
  initialAttempts,
}: QuizDetailClientProps) {
  const router = useRouter();
  const [attempts, setAttempts] = useState<TeacherQuizAttempt[]>(initialAttempts);
  const [copied, setCopied] = useState(false);
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    setAttempts(initialAttempts);
  }, [initialAttempts]);

  // Realtime subscription untuk peserta quiz yang baru selesai
  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`teacher-quiz-${quiz.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "teacher_quiz_attempts",
          filter: `quiz_id=eq.${quiz.id}`,
        },
        (payload) => {
          const incoming = payload.new as TeacherQuizAttempt;
          setAttempts((prev) => {
            if (prev.some((a) => a.id === incoming.id)) return prev;
            return [...prev, incoming];
          });
        }
      )
      .subscribe((status) => {
        setIsLive(status === "SUBSCRIBED");
      });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [quiz.id]);

  const isSpeedMode = quiz.game_mode === "siapa_cepat";

  // Urutkan peringkat:
  // - Mode siapa_tepat: jumlah salah terendah ke terbanyak, lalu skor tertinggi, lalu durasi tercepat
  // - Mode siapa_cepat: skor tertinggi, lalu durasi tercepat
  const rankedAttempts = useMemo(() => {
    return [...attempts].sort((a, b) => {
      if (!isSpeedMode) {
        const wrongDiff = getAttemptWrongCount(a) - getAttemptWrongCount(b);
        if (wrongDiff !== 0) return wrongDiff;
      }
      if (b.score !== a.score) return b.score - a.score;
      return a.duration_seconds - b.duration_seconds;
    });
  }, [attempts, isSpeedMode]);

  const topScorer = rankedAttempts[0] ?? null;

  const avgScore = useMemo(() => {
    if (rankedAttempts.length === 0) return 0;
    const total = rankedAttempts.reduce((sum, a) => sum + a.score, 0);
    return Math.round(total / rankedAttempts.length);
  }, [rankedAttempts]);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(quiz.access_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Abaikan
    }
  };

  const handleExportCsv = () => {
    const lines = [
      ["LAPORAN HASIL QUIZ PLAYMU"].map(escapeCsv).join(","),
      ["Judul Quiz", quiz.title].map(escapeCsv).join(","),
      ["Jenjang / Gerbang", `Kelas ${quiz.grade_level} - ${quiz.gate === "al_islam" ? "Al-Islam" : "Kemuhammadiyahan"}`].map(escapeCsv).join(","),
      ["Mode Quiz", quiz.game_mode === "siapa_cepat" ? "Siapa Cepat" : "Siapa Tepat"].map(escapeCsv).join(","),
      "",
      ["Peringkat", "Nama Siswa", "Skor Total", "Jawaban Benar", "Jumlah Salah", "Total Soal", "Akurasi (%)", "Durasi (Menit)", "Waktu Selesai"].map(escapeCsv).join(","),
      ...rankedAttempts.map((a, idx) => {
        const acc =
          a.total_questions > 0
            ? Math.round((a.correct_count / a.total_questions) * 100)
            : 0;
        const wrongs = getAttemptWrongCount(a);
        return [
          idx + 1,
          a.student_name,
          a.score,
          a.correct_count,
          wrongs,
          a.total_questions,
          `${acc}%`,
          (a.duration_seconds / 60).toFixed(2),
          new Date(a.completed_at).toLocaleString("id-ID", {
            timeZone: "Asia/Jakarta",
          }),
        ]
          .map(escapeCsv)
          .join(",");
      }),
    ];

    const csv = "\uFEFF" + lines.join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `hasil-quiz-${quiz.access_code}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSignOut = async () => {
    await signOutTeacher();
    router.push("/");
    router.refresh();
  };

  return (
    <div className="relative min-h-screen bg-playmu-cream text-playmu-navy">
      <ArabesquePattern className="fixed inset-0 h-full w-full text-playmu-navy opacity-[0.06]" />
      <TeacherHeader teacherName={teacher.full_name} onSignOut={handleSignOut} />

      <main className="relative z-10 mx-auto max-w-6xl px-4 py-6 space-y-6">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => router.push("/teacher/dashboard")}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-playmu-navy/70 hover:text-playmu-navy transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Dashboard
          </button>

          <div className="flex-1" />

          <Badge variant={isLive ? "success" : "gold"} dot>
            <Radio className="mr-1 inline h-3 w-3" />
            {isLive ? "Live Realtime" : "Menghubungkan..."}
          </Badge>

          <Button
            variant="sky"
            size="sm"
            onClick={handleExportCsv}
            disabled={rankedAttempts.length === 0}
          >
            <Download className="h-4 w-4" />
            Unduh Hasil (CSV)
          </Button>

          <Button variant="gold" size="sm" onClick={handleCopyCode}>
            {copied ? (
              <>
                <Check className="h-4 w-4" />
                Kode Tersalin!
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                Salin Kode ({quiz.access_code})
              </>
            )}
          </Button>
        </div>

        {/* Info Quiz Card */}
        <Card variant="white">
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <Badge variant="sky">Kelas {quiz.grade_level}</Badge>
                  <Badge variant={quiz.gate === "al_islam" ? "navy" : "sage"}>
                    {quiz.gate === "al_islam" ? "Al-Islam" : "Kemuhammadiyahan"}
                  </Badge>
                  <Badge
                    variant={quiz.game_mode === "siapa_cepat" ? "gold" : "sky"}
                  >
                    {quiz.game_mode === "siapa_cepat" ? (
                      <span className="inline-flex items-center gap-1">
                        <Zap className="h-3 w-3" /> Mode Siapa Cepat
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1">
                        <Target className="h-3 w-3" /> Mode Siapa Tepat
                      </span>
                    )}
                  </Badge>
                </div>
                <CardTitle className="text-xl sm:text-2xl">{quiz.title}</CardTitle>
              </div>
              <div className="rounded-2xl border-2 border-playmu-gold bg-playmu-cream px-4 py-2 text-center">
                <p className="text-[10px] font-bold uppercase tracking-wider text-playmu-navy/60">
                  Kode Akses Quiz
                </p>
                <p className="font-mono text-2xl font-extrabold tracking-[0.2em] text-playmu-navy">
                  {quiz.access_code}
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-wrap items-center gap-5 text-xs font-semibold text-playmu-navy/70">
              <span className="flex items-center gap-1.5">
                <HelpCircle className="h-4 w-4" />
                {questions.length} Soal
              </span>
              <span className="flex items-center gap-1.5">
                <Users className="h-4 w-4" />
                {rankedAttempts.length} Peserta
              </span>
              <span className="flex items-center gap-1.5">
                <Trophy className="h-4 w-4 text-playmu-gold-dark" />
                Rata-rata Skor: {avgScore}
              </span>
              {quiz.time_limit_seconds && quiz.time_limit_seconds > 0 && (
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-playmu-navy/60" />
                  {isSpeedMode
                    ? `Waktu per Soal: ${
                        quiz.time_limit_seconds >= 60
                          ? `${(quiz.time_limit_seconds / 60).toFixed(1).replace(/\.0$/, "")} menit`
                          : `${quiz.time_limit_seconds} detik`
                      }`
                    : `Batas COT: ${Math.round(quiz.time_limit_seconds / 60)} menit`}
                </span>
              )}
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-playmu-sage bg-playmu-sage-soft/40 p-3 text-xs">
              <HeartHandshake className="mt-0.5 h-4 w-4 shrink-0 text-playmu-sage-dark" />
              <div>
                <span className="font-bold text-playmu-sage-dark">
                  Pesan Motivasi Guru:{" "}
                </span>
                <span className="italic text-playmu-navy">
                  &ldquo;{quiz.motivation_message}&rdquo;
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sorotan Nilai Tertinggi (Top Scorer Spotlight) */}
        {topScorer && (
          <Card
            variant="cream"
            className="border-2 border-playmu-gold bg-gradient-to-r from-amber-50 via-playmu-cream to-white shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-playmu-gold text-playmu-navy-dark shadow-sm">
                  <Crown className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-playmu-gold-dark">
                    {isSpeedMode
                      ? "Peraih Nilai Tertinggi Saat Ini"
                      : "Peringkat #1 (Kesalahan Paling Sedikit)"}
                  </p>
                  <h2 className="text-lg font-extrabold text-playmu-navy">
                    {topScorer.student_name}
                  </h2>
                  <p className="text-xs text-playmu-navy/70">
                    {isSpeedMode
                      ? `Benar ${topScorer.correct_count}/${topScorer.total_questions} soal`
                      : `Salah ${getAttemptWrongCount(topScorer)}x`}
                    {" "}&bull; Waktu {formatDurationMinutes(topScorer.duration_seconds)}
                  </p>
                </div>
              </div>

              <div className="text-right">
                <span className="text-3xl font-extrabold text-playmu-gold-dark">
                  {topScorer.score}
                </span>
                <span className="ml-1 text-xs font-bold text-playmu-navy/60">
                  Poin
                </span>
              </div>
            </div>
          </Card>
        )}

        {/* Tabel Peringkat & Hasil Peserta */}
        <div className="space-y-3">
          <h2 className="text-lg font-extrabold flex items-center gap-2">
            <Trophy className="h-5 w-5 text-playmu-gold-dark" />
            Daftar Peserta &amp; Perolehan Nilai
          </h2>

          {rankedAttempts.length === 0 ? (
            <Card variant="white" className="py-10 text-center">
              <Users className="mx-auto mb-2 h-10 w-10 text-playmu-navy/25" />
              <p className="text-sm font-medium text-playmu-navy/65">
                Belum ada siswa yang menyelesaikan quiz ini. Bagikan kode{" "}
                <span className="font-mono font-bold text-playmu-navy">
                  {quiz.access_code}
                </span>{" "}
                kepada siswa!
              </p>
            </Card>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-playmu-sky-light/60 bg-white shadow-sm">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-playmu-sky-light/40 text-left text-xs font-bold uppercase tracking-wider text-playmu-navy/70">
                    <th className="px-4 py-3">Peringkat</th>
                    <th className="px-4 py-3">Nama Siswa</th>
                    <th className="px-4 py-3 text-center">Skor Total</th>
                    <th className="px-4 py-3 text-center">Benar</th>
                    {!isSpeedMode && (
                      <th className="px-4 py-3 text-center">Jumlah Salah</th>
                    )}
                    <th className="px-4 py-3 text-center">Akurasi</th>
                    <th className="px-4 py-3 text-center">Waktu (Menit)</th>
                    <th className="px-4 py-3">Waktu Selesai</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-playmu-sky-light/30">
                  {rankedAttempts.map((a, idx) => {
                    const accuracy =
                      a.total_questions > 0
                        ? Math.round((a.correct_count / a.total_questions) * 100)
                        : 0;
                    const wrongs = getAttemptWrongCount(a);
                    return (
                      <tr
                        key={a.id}
                        className={
                          idx === 0
                            ? "bg-amber-50/40 font-semibold"
                            : "hover:bg-playmu-cream/40 transition-colors"
                        }
                      >
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-extrabold ${
                              idx === 0
                                ? "bg-playmu-gold text-playmu-navy-dark"
                                : idx === 1
                                  ? "bg-slate-200 text-slate-700"
                                  : idx === 2
                                    ? "bg-amber-200/70 text-amber-900"
                                    : "bg-playmu-cream text-playmu-navy/70"
                            }`}
                          >
                            {idx + 1}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-bold text-playmu-navy">
                          {a.student_name}
                        </td>
                        <td className="px-4 py-3 text-center font-extrabold text-playmu-gold-dark">
                          {a.score}
                        </td>
                        <td className="px-4 py-3 text-center font-semibold">
                          {a.correct_count}/{a.total_questions}
                        </td>
                        {!isSpeedMode && (
                          <td className="px-4 py-3 text-center">
                            <Badge variant={wrongs === 0 ? "success" : "gold"}>
                              {wrongs}x salah
                            </Badge>
                          </td>
                        )}
                        <td className="px-4 py-3 text-center">
                          <Badge variant={accuracy >= 70 ? "success" : "gold"}>
                            {accuracy}%
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-center text-xs text-playmu-navy/70">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-playmu-navy/40" />
                            {formatDurationMinutes(a.duration_seconds)}
                          </span>
                        </td>
                        <td
                          suppressHydrationWarning
                          className="px-4 py-3 text-xs text-playmu-navy/60"
                        >
                          {new Date(a.completed_at).toLocaleString("id-ID", {
                            day: "numeric",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                            timeZone: "Asia/Jakarta",
                          })}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Ringkasan Soal dalam Quiz */}
        <Card variant="white">
          <CardHeader>
            <CardTitle className="text-base">
              Daftar Soal dalam Quiz ({questions.length} Soal)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {questions.map((q, idx) => (
              <div
                key={q.id}
                className="rounded-xl border border-playmu-cream-dark bg-playmu-cream/25 p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-playmu-navy/60">
                    Soal #{idx + 1}
                  </span>
                  <Badge variant="gold">+{q.points} Poin</Badge>
                </div>
                <p className="mt-1 text-sm font-bold text-playmu-navy">
                  {q.question}
                </p>
                <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {q.options.map((opt) => (
                    <div
                      key={opt.id}
                      className={`rounded-lg px-2.5 py-1.5 text-xs ${
                        opt.is_correct
                          ? "bg-playmu-sage-soft font-bold text-playmu-sage-dark border border-playmu-sage"
                          : "bg-white text-playmu-navy/75 border border-playmu-sky-light/50"
                      }`}
                    >
                      {opt.id.toUpperCase()}. {opt.text}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
