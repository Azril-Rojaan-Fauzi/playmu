"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  HelpCircle,
  KeyRound,
  Target,
  Zap,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { getStudentQuizByCode } from "@/actions/quiz-actions";
import { linkClassToStudentSession } from "@/actions/student-actions";
import { clearLocalSubmissions, getLocalSubmissions } from "@/lib/local-progress";
import { STUDENT_STORAGE_KEY, type StoredStudentSession } from "@/components/student/JoinClassClient";
import type { GateType, GradeLevel } from "@/types/database";
import type { TeacherQuiz } from "@/types/quiz";

interface LinkClassModalProps {
  open: boolean;
  onClose: () => void;
  sessionId: string;
  studentName: string;
  currentGrade: GradeLevel;
  currentGate: GateType;
  linkedClassName?: string | null;
}

export function LinkClassModal({
  open,
  onClose,
  sessionId,
  studentName,
  currentGrade,
  currentGate,
  linkedClassName,
}: LinkClassModalProps) {
  const router = useRouter();
  const [accessCode, setAccessCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [foundQuiz, setFoundQuiz] = useState<{
    quiz: TeacherQuiz;
    questionCount: number;
  } | null>(null);

  const handleClose = () => {
    setFoundQuiz(null);
    setError(null);
    setSuccessMsg(null);
    setAccessCode("");
    onClose();
  };

  const handleContinueToQuiz = () => {
    if (!foundQuiz) return;
    const quizId = foundQuiz.quiz.id;
    handleClose();
    router.push(`/adventure/quiz/${quizId}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    const cleanCode = accessCode.trim().toUpperCase();
    if (cleanCode.length < 4) {
      setError("Masukkan 6 digit kode quiz dari gurumu.");
      return;
    }

    setLoading(true);
    try {
      // 1. Cek apakah kode merujuk ke Quiz buatan guru (mode Quizizz)
      const quizRes = await getStudentQuizByCode(cleanCode);
      if (quizRes.success && quizRes.data?.quiz) {
        setFoundQuiz({
          quiz: quizRes.data.quiz,
          questionCount: quizRes.data.questions.length,
        });
        setLoading(false);
        return;
      }

      // 2. Fallback: cek kode kelas jika ada kelas yang menggunakan kode tersebut
      const localSubs = getLocalSubmissions(sessionId);
      const res = await linkClassToStudentSession(sessionId, cleanCode, localSubs);

      if (!res.success || !res.data) {
        setError(
          quizRes.error ??
          res.error ??
          "Kode quiz tidak ditemukan atau sudah ditutup oleh guru."
        );
        setLoading(false);
        return;
      }

      const result = res.data as {
        session: { id: string; student_name: string };
        classRoom: { name: string; grade_level: string; access_code: string };
      };

      // Perbarui cookie & localStorage ke sesi kelas yang baru tertaut
      document.cookie = `playmu_session_id=${encodeURIComponent(result.session.id)}; path=/; max-age=604800; SameSite=Lax`;
      const stored: StoredStudentSession = {
        sessionId: result.session.id,
        studentName: result.session.student_name || studentName,
        gradeLevel: (result.classRoom.grade_level as GradeLevel) || currentGrade,
        initialGate: currentGate,
        classCode: result.classRoom.access_code,
        className: result.classRoom.name,
      };
      localStorage.setItem(STUDENT_STORAGE_KEY, JSON.stringify(stored));
      clearLocalSubmissions(sessionId);

      setSuccessMsg(`Berhasil terhubung ke ${result.classRoom.name}!`);
      setLoading(false);

      setTimeout(() => {
        onClose();
        setSuccessMsg(null);
        setAccessCode("");
        router.refresh();
      }, 900);
    } catch {
      setError("Terjadi gangguan koneksi. Coba beberapa saat lagi.");
      setLoading(false);
    }
  };

  const renderQuizTimeLabel = (quiz: TeacherQuiz) => {
    if (quiz.game_mode === "siapa_cepat") {
      const secs =
        quiz.time_limit_seconds && quiz.time_limit_seconds > 0
          ? quiz.time_limit_seconds
          : 15;
      return secs >= 60
        ? `${(secs / 60).toFixed(1).replace(/\.0$/, "")} Menit / Soal`
        : `${secs} Detik / Soal`;
    }
    if (quiz.time_limit_seconds && quiz.time_limit_seconds > 0) {
      return `${Math.round(quiz.time_limit_seconds / 60)} Menit`;
    }
    return "Tanpa Batas Waktu";
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={foundQuiz ? "Detail Quiz Ditemukan" : "Masukkan Kode Quiz"}
      maxWidth="max-w-md"
    >
      {foundQuiz ? (
        <div className="space-y-4">
          <div className="rounded-2xl border-2 border-playmu-gold/50 bg-playmu-cream/55 p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant="sky">Kelas {foundQuiz.quiz.grade_level}</Badge>
              <Badge
                variant={
                  foundQuiz.quiz.gate === "al_islam" ? "navy" : "sage"
                }
              >
                {foundQuiz.quiz.gate === "al_islam"
                  ? "Al-Islam"
                  : "Kemuhammadiyahan"}
              </Badge>
              <Badge
                variant={
                  foundQuiz.quiz.game_mode === "siapa_cepat" ? "gold" : "sage"
                }
              >
                {foundQuiz.quiz.game_mode === "siapa_cepat" ? (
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

            <div>
              <h3 className="text-lg font-extrabold text-playmu-navy leading-snug">
                {foundQuiz.quiz.title}
              </h3>
              {foundQuiz.quiz.description && (
                <p className="mt-1 text-xs text-playmu-navy/75">
                  {foundQuiz.quiz.description}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div className="rounded-xl border border-playmu-cream-dark bg-white p-2.5">
                <p className="flex items-center gap-1 text-[10px] font-bold uppercase text-playmu-navy/55">
                  <HelpCircle className="h-3 w-3" /> Jumlah Soal
                </p>
                <p className="mt-0.5 text-sm font-extrabold text-playmu-navy">
                  {foundQuiz.questionCount} Soal
                </p>
              </div>
              <div className="rounded-xl border border-playmu-cream-dark bg-white p-2.5">
                <p className="flex items-center gap-1 text-[10px] font-bold uppercase text-playmu-navy/55">
                  <Clock className="h-3 w-3" /> Batas Waktu
                </p>
                <p className="mt-0.5 text-sm font-extrabold text-playmu-navy">
                  {renderQuizTimeLabel(foundQuiz.quiz)}
                </p>
              </div>
            </div>

            <p className="rounded-xl bg-white/80 px-3 py-2 text-[11px] font-medium text-playmu-navy/80">
              {foundQuiz.quiz.game_mode === "siapa_cepat"
                ? "Mode Siapa Cepat: Jawab tiap soal sebelum waktu habis. Kamu tetap lanjut ke soal berikutnya meski jawaban salah."
                : "Mode Siapa Tepat: Temukan jawaban yang benar di setiap pos untuk dapat lanjut ke soal berikutnya."}
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleClose}
            >
              Tutup
            </Button>
            <Button
              type="button"
              variant="gold"
              size="sm"
              onClick={handleContinueToQuiz}
            >
              <span>Lanjut Mengerjakan</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="text-sm text-playmu-navy/75 leading-relaxed">
            Masukkan 6 digit kode quiz dari gurumu untuk melihat detail dan mulai mengerjakan kuis interaktif.
          </p>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-bold text-emerald-700">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="linkClassCode"
              className="mb-1.5 block text-xs font-bold text-playmu-navy"
            >
              Kode Quiz (6 Digit)
            </label>
            <input
              id="linkClassCode"
              type="text"
              value={accessCode}
              onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
              placeholder="Contoh: MUH7A2"
              maxLength={6}
              required
              autoComplete="off"
              spellCheck={false}
              className="h-12 w-full rounded-xl border-2 border-playmu-sky-light bg-playmu-cream/40 px-4 text-center font-mono text-xl font-extrabold tracking-[0.25em] text-playmu-navy uppercase placeholder:text-sm placeholder:font-sans placeholder:font-normal placeholder:tracking-normal placeholder:text-playmu-navy/40 focus:border-playmu-navy focus:bg-white focus:outline-none transition-colors"
            />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleClose}
            >
              Batal
            </Button>
            <Button type="submit" variant="gold" size="sm" loading={loading}>
              <KeyRound className="h-4 w-4" />
              <span>Cari Quiz</span>
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
