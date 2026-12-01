"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Copy,
  Check,
  Users,
  Trophy,
  ToggleLeft,
  ToggleRight,
  Eye,
  Sparkles,
  Zap,
  Target,
  Trash2,
  HelpCircle,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ArabesquePattern } from "@/components/decorations/ArabesquePattern";
import { TeacherHeader } from "@/components/layout/TeacherHeader";
import { signOutTeacher } from "@/actions/auth-actions";
import {
  deleteTeacherQuiz,
  toggleTeacherQuizStatus,
} from "@/actions/quiz-actions";
import CreateQuizModal from "@/components/teacher/CreateQuizModal";
import type { Teacher } from "@/types/database";
import type { TeacherQuizWithStats } from "@/types/quiz";

interface DashboardStats {
  totalQuizzes: number;
  totalParticipants: number;
  highestScore: number;
}

interface TeacherDashboardClientProps {
  teacher: Teacher;
  quizzes: TeacherQuizWithStats[];
  stats: DashboardStats;
}

export default function TeacherDashboardClient({
  teacher,
  quizzes,
  stats,
}: TeacherDashboardClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyCode = async (quizId: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(quizId);
      setTimeout(
        () => setCopiedId((prev) => (prev === quizId ? null : prev)),
        2000
      );
    } catch {
      // Abaikan jika clipboard diblokir
    }
  };

  const handleSignOut = async () => {
    await signOutTeacher();
    router.push("/");
    router.refresh();
  };

  const handleToggleStatus = (quizId: string, newStatus: boolean) => {
    startTransition(async () => {
      await toggleTeacherQuizStatus(quizId, newStatus);
      router.refresh();
    });
  };

  const handleDeleteQuiz = (quizId: string, title: string) => {
    if (!confirm(`Hapus quiz "${title}" beserta seluruh riwayat nilainya?`)) {
      return;
    }
    startTransition(async () => {
      await deleteTeacherQuiz(quizId);
      router.refresh();
    });
  };

  return (
    <div className="relative min-h-screen bg-playmu-cream text-playmu-navy">
      <ArabesquePattern className="fixed inset-0 h-full w-full text-playmu-navy opacity-[0.06]" />
      <TeacherHeader teacherName={teacher.full_name} onSignOut={handleSignOut} />

      <main className="relative z-10 mx-auto max-w-6xl px-4 py-6 space-y-6">
        {/* Greeting */}
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">
            Assalamu&apos;alaikum, {teacher.full_name.split(" ")[0]}!
          </h1>
          <p className="mt-1 text-sm text-playmu-navy/70">
            {teacher.school_name ? `${teacher.school_name} — ` : ""}
            Dashboard Quiz Interaktif Guru PlayMU
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card variant="sky" hoverable className="text-center">
            <div className="flex flex-col items-center gap-1">
              <Sparkles className="h-7 w-7 text-playmu-navy" />
              <span className="text-3xl font-extrabold">{stats.totalQuizzes}</span>
              <span className="text-xs font-semibold text-playmu-navy/70">
                Quiz Aktif
              </span>
            </div>
          </Card>
          <Card variant="sage" hoverable className="text-center">
            <div className="flex flex-col items-center gap-1">
              <Users className="h-7 w-7 text-playmu-navy" />
              <span className="text-3xl font-extrabold">
                {stats.totalParticipants}
              </span>
              <span className="text-xs font-semibold text-playmu-navy/70">
                Total Peserta Quiz
              </span>
            </div>
          </Card>
          <Card variant="cream" hoverable className="text-center">
            <div className="flex flex-col items-center gap-1">
              <Trophy className="h-7 w-7 text-playmu-gold-dark" />
              <span className="text-3xl font-extrabold">
                {stats.highestScore}
              </span>
              <span className="text-xs font-semibold text-playmu-navy/70">
                Nilai Tertinggi
              </span>
            </div>
          </Card>
        </div>

        {/* Quiz List Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <HelpCircle className="h-5 w-5" />
            Daftar Quiz Saya
          </h2>
          <Button
            variant="gold"
            size="sm"
            onClick={() => setShowCreateModal(true)}
          >
            <Plus className="h-4 w-4" />
            Buat Quiz Baru
          </Button>
        </div>

        {/* Quiz Cards */}
        {quizzes.length === 0 ? (
          <Card variant="white" className="text-center py-12">
            <Sparkles className="mx-auto h-12 w-12 text-playmu-gold-dark/50 mb-3" />
            <p className="text-sm text-playmu-navy/65 font-medium">
              Belum ada quiz yang dibuat. Klik{" "}
              <strong>&quot;Buat Quiz Baru&quot;</strong> untuk membuat soal &amp;
              membagikan kode quiz ke siswa!
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {quizzes.map((quiz) => (
              <Card
                key={quiz.id}
                variant="white"
                hoverable
                className={`flex flex-col justify-between transition-opacity ${
                  !quiz.is_active ? "opacity-60" : ""
                }`}
              >
                <div>
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <CardTitle className="line-clamp-2">{quiz.title}</CardTitle>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          <Badge variant="sky">Kelas {quiz.grade_level}</Badge>
                          <Badge
                            variant={
                              quiz.gate === "al_islam" ? "navy" : "sage"
                            }
                          >
                            {quiz.gate === "al_islam"
                              ? "Al-Islam"
                              : "Kemuhammadiyahan"}
                          </Badge>
                          <Badge
                            variant={
                              quiz.game_mode === "siapa_cepat" ? "gold" : "sky"
                            }
                          >
                            {quiz.game_mode === "siapa_cepat" ? (
                              <span className="inline-flex items-center gap-1">
                                <Zap className="h-3 w-3" /> Siapa Cepat
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1">
                                <Target className="h-3 w-3" /> Siapa Tepat
                              </span>
                            )}
                          </Badge>
                        </div>
                      </div>
                      <span
                        className={`shrink-0 inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          quiz.is_active
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-red-100 text-red-600"
                        }`}
                      >
                        {quiz.is_active ? "Aktif" : "Tutup"}
                      </span>
                    </div>
                  </CardHeader>

                  <CardContent>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="text-xs font-medium text-playmu-navy/60">
                        Kode Quiz:
                      </span>
                      <span className="rounded-lg bg-playmu-cream px-3 py-1 font-mono text-lg font-extrabold tracking-[0.2em] text-playmu-navy">
                        {quiz.access_code}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-playmu-navy/70">
                      <span>{quiz.question_count} Soal</span>
                      <span>{quiz.attempt_count} Peserta</span>
                      {quiz.top_score !== null && (
                        <span className="font-bold text-playmu-gold-dark">
                          Tertinggi: {quiz.top_score}
                        </span>
                      )}
                    </div>
                  </CardContent>
                </div>

                <CardFooter className="flex-wrap gap-2">
                  <Button
                    variant="gold"
                    size="sm"
                    onClick={() => handleCopyCode(quiz.id, quiz.access_code)}
                    disabled={!quiz.is_active}
                  >
                    {copiedId === quiz.id ? (
                      <>
                        <Check className="h-4 w-4" />
                        Tersalin!
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        Salin Kode
                      </>
                    )}
                  </Button>

                  <Button
                    variant="sky"
                    size="sm"
                    onClick={() => router.push(`/teacher/quiz/${quiz.id}`)}
                  >
                    <Eye className="h-4 w-4" />
                    Detail
                  </Button>

                  <div className="ml-auto flex items-center gap-1.5">
                    <button
                      onClick={() => handleToggleStatus(quiz.id, !quiz.is_active)}
                      disabled={isPending}
                      className="text-playmu-navy/60 hover:text-playmu-navy transition-colors cursor-pointer disabled:opacity-40"
                      title={quiz.is_active ? "Tutup quiz" : "Aktifkan quiz"}
                    >
                      {quiz.is_active ? (
                        <ToggleRight className="h-6 w-6 text-emerald-600" />
                      ) : (
                        <ToggleLeft className="h-6 w-6 text-red-400" />
                      )}
                    </button>
                    <button
                      onClick={() => handleDeleteQuiz(quiz.id, quiz.title)}
                      disabled={isPending}
                      className="rounded-lg p-1 text-red-400 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer disabled:opacity-40"
                      title="Hapus quiz"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </main>

      <CreateQuizModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
      />
    </div>
  );
}
