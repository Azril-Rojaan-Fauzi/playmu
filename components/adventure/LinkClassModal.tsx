"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, CheckCircle2, AlertCircle } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { getStudentQuizByCode } from "@/actions/quiz-actions";
import { linkClassToStudentSession } from "@/actions/student-actions";
import { clearLocalSubmissions, getLocalSubmissions } from "@/lib/local-progress";
import { STUDENT_STORAGE_KEY, type StoredStudentSession } from "@/components/student/JoinClassClient";
import type { GateType, GradeLevel } from "@/types/database";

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
        setSuccessMsg(`Quiz "${quizRes.data.quiz.title}" ditemukan! Memulai...`);
        setLoading(false);
        setTimeout(() => {
          onClose();
          setSuccessMsg(null);
          setAccessCode("");
          router.push(`/adventure/quiz/${quizRes.data!.quiz.id}`);
        }, 600);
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

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Masukkan Kode Quiz"
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-sm text-playmu-navy/75 leading-relaxed">
          Masukkan 6 digit kode quiz dari gurumu untuk langsung mengerjakan kuis interaktif.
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
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" variant="gold" size="sm" loading={loading}>
            <KeyRound className="h-4 w-4" />
            <span>Gabung Quiz</span>
          </Button>
        </div>
      </form>
    </Modal>
  );
}
