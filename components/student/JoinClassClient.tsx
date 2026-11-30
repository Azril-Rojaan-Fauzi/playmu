"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  Sparkles,
  UserCheck,
  AlertCircle,
  ArrowLeft,
  GraduationCap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ArabesquePattern } from "@/components/decorations/ArabesquePattern";
import { SunIcon } from "@/components/decorations/SunIcon";
import { IslamicCrescent } from "@/components/decorations/IslamicCrescent";
import { createLocalStudentSession } from "@/actions/student-actions";
import type { GateType, GradeLevel } from "@/types/database";

export const STUDENT_STORAGE_KEY = "playmu_student_session";

export interface StoredStudentSession {
  sessionId: string;
  studentName: string;
  gradeLevel: GradeLevel;
  initialGate: GateType;
  classCode?: string;
  className?: string;
}

const GRADES: { value: GradeLevel; label: string; desc: string }[] = [
  { value: "VII", label: "Kelas VII", desc: "Tingkat 1" },
  { value: "VIII", label: "Kelas VIII", desc: "Tingkat 2" },
  { value: "IX", label: "Kelas IX", desc: "Tingkat 3" },
];

const GATES: {
  value: GateType;
  title: string;
  subtitle: string;
}[] = [
  {
    value: "al_islam",
    title: "Gerbang Al-Islam",
    subtitle: "Al-Qur'an, Akidah, Akhlak & Fiqih",
  },
  {
    value: "kemuhammadiyahan",
    title: "Gerbang Kemuhammadiyahan",
    subtitle: "Sejarah, Tokoh & Amal Usaha",
  },
];

export function JoinClassClient() {
  const router = useRouter();
  const [studentName, setStudentName] = useState("");
  const [selectedGrade, setSelectedGrade] = useState<GradeLevel>("VII");
  const [selectedGate, setSelectedGate] = useState<GateType>("al_islam");
  const [savedSession, setSavedSession] = useState<StoredStudentSession | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Cek sesi sebelumnya di localStorage untuk Auto-Resume
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STUDENT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StoredStudentSession;
        if (parsed?.sessionId && parsed?.studentName) {
          setSavedSession({
            ...parsed,
            gradeLevel: parsed.gradeLevel || "VII",
            initialGate: parsed.initialGate || "al_islam",
          });
        }
      }
    } catch {
      // Abaikan jika localStorage korup
    }
  }, []);

  const persistSessionAndRedirect = (payload: StoredStudentSession) => {
    localStorage.setItem(STUDENT_STORAGE_KEY, JSON.stringify(payload));
    document.cookie = `playmu_session_id=${encodeURIComponent(payload.sessionId)}; path=/; max-age=604800; SameSite=Lax`;
    document.cookie = `playmu_initial_gate=${encodeURIComponent(payload.initialGate)}; path=/; max-age=604800; SameSite=Lax`;
    router.push("/adventure");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanName = studentName.trim();
    if (!cleanName) {
      setError("Tuliskan nama lengkapmu terlebih dahulu.");
      return;
    }

    setLoading(true);
    try {
      const res = await createLocalStudentSession(
        cleanName,
        selectedGrade,
        selectedGate
      );
      if (!res.success || !res.data) {
        setError(res.error ?? "Gagal memulai sesi petualangan.");
        setLoading(false);
        return;
      }

      const resultData = res.data as {
        session: { id: string; student_name: string };
        gradeLevel: GradeLevel;
        initialGate: GateType;
      };

      persistSessionAndRedirect({
        sessionId: resultData.session.id,
        studentName: resultData.session.student_name,
        gradeLevel: resultData.gradeLevel,
        initialGate: resultData.initialGate,
      });
    } catch {
      setError("Terjadi gangguan koneksi. Coba beberapa saat lagi.");
      setLoading(false);
    }
  };

  const handleResume = () => {
    if (!savedSession) return;
    setLoading(true);
    persistSessionAndRedirect(savedSession);
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-playmu-cream px-4 py-10 text-playmu-navy">
      <ArabesquePattern className="fixed inset-0 h-full w-full text-playmu-navy opacity-20" />

      <div className="relative z-10 w-full max-w-lg space-y-5">
        {/* Back link */}
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-playmu-navy/75 hover:text-playmu-navy transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Beranda
        </Link>

        {/* Brand header */}
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-playmu-navy shadow-md">
            <SunIcon size={34} className="text-playmu-gold" />
          </div>
          <h1 className="text-2xl font-extrabold text-playmu-navy sm:text-3xl">
            Mulai Petualangan
          </h1>
          <p className="mt-1.5 text-sm text-playmu-navy/75">
            Isi namamu, pilih jenjang kelas, dan tentukan gerbang belajar awalmu!
          </p>
        </div>

        {/* Auto-Resume Banner */}
        {savedSession && (
          <Card variant="sage" className="border-playmu-sage shadow-sm">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-playmu-sage-dark text-white">
                <UserCheck className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-playmu-sage-dark">
                  Sesi Sebelumnya Ditemukan
                </p>
                <p className="mt-0.5 text-sm font-bold text-playmu-navy truncate">
                  Lanjutkan petualangan sebagai {savedSession.studentName}?
                </p>
                <p className="text-xs text-playmu-navy/75">
                  Kelas {savedSession.gradeLevel} &bull;{" "}
                  {savedSession.initialGate === "kemuhammadiyahan"
                    ? "Gerbang Kemuhammadiyahan"
                    : "Gerbang Al-Islam"}
                  {savedSession.className ? ` • ${savedSession.className}` : " • Mode Mandiri"}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    variant="sage"
                    size="sm"
                    onClick={handleResume}
                    loading={loading}
                  >
                    <span>Lanjutkan</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      localStorage.removeItem(STUDENT_STORAGE_KEY);
                      setSavedSession(null);
                    }}
                  >
                    Ganti Akun
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* Main Onboarding Form */}
        <Card variant="white" className="border-playmu-cream-dark shadow-md">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* 1. Nama Lengkap */}
            <div>
              <label
                htmlFor="studentName"
                className="mb-1.5 block text-sm font-bold text-playmu-navy"
              >
                1. Nama Lengkapmu
              </label>
              <input
                id="studentName"
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Contoh: Ahmad Fauzi"
                maxLength={60}
                required
                autoComplete="name"
                spellCheck={false}
                suppressHydrationWarning
                className="h-12 w-full rounded-xl border-2 border-playmu-sky-light bg-playmu-cream/40 px-4 text-base font-medium text-playmu-navy placeholder:text-playmu-navy/40 focus:border-playmu-navy focus:bg-white focus:outline-none transition-colors"
              />
            </div>

            {/* 2. Pilihan Jenjang Kelas */}
            <div>
              <span className="mb-2 flex items-center gap-1.5 text-sm font-bold text-playmu-navy">
                <GraduationCap className="h-4 w-4 text-playmu-navy/70" />
                2. Pilih Jenjang Kelas
              </span>
              <div className="grid grid-cols-3 gap-2.5">
                {GRADES.map((g) => {
                  const active = selectedGrade === g.value;
                  return (
                    <button
                      key={g.value}
                      type="button"
                      onClick={() => setSelectedGrade(g.value)}
                      className={cn(
                        "flex flex-col items-center justify-center rounded-xl border-2 px-3 py-3 text-center transition-all cursor-pointer",
                        active
                          ? "border-playmu-navy bg-playmu-navy text-white shadow-sm"
                          : "border-playmu-sky-light bg-playmu-cream/40 text-playmu-navy hover:border-playmu-navy/40 hover:bg-white"
                      )}
                    >
                      <span className="text-sm font-extrabold">{g.label}</span>
                      <span
                        className={cn(
                          "text-[11px]",
                          active ? "text-white/80" : "text-playmu-navy/60"
                        )}
                      >
                        {g.desc}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Pilihan Portal / Gerbang Awal */}
            <div>
              <span className="mb-2 block text-sm font-bold text-playmu-navy">
                3. Pilih Gerbang Belajar Awal
              </span>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {GATES.map((gate) => {
                  const active = selectedGate === gate.value;
                  const isAlIslam = gate.value === "al_islam";
                  return (
                    <button
                      key={gate.value}
                      type="button"
                      onClick={() => setSelectedGate(gate.value)}
                      className={cn(
                        "flex items-center gap-3 rounded-xl border-2 p-3 text-left transition-all cursor-pointer",
                        active
                          ? isAlIslam
                            ? "border-playmu-navy bg-playmu-sky-light/50 shadow-sm"
                            : "border-playmu-sage-dark bg-playmu-sage-soft/60 shadow-sm"
                          : "border-playmu-sky-light bg-playmu-cream/30 hover:border-playmu-navy/30 hover:bg-white"
                      )}
                    >
                      <div
                        className={cn(
                          "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
                          isAlIslam ? "bg-playmu-navy" : "bg-playmu-sage-dark"
                        )}
                      >
                        {isAlIslam ? (
                          <IslamicCrescent size={22} className="text-playmu-gold" />
                        ) : (
                          <SunIcon size={24} className="text-playmu-gold" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-extrabold text-playmu-navy leading-tight">
                          {gate.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-playmu-navy/70 leading-snug">
                          {gate.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-1">
              <Button type="submit" variant="gold" size="lg" block loading={loading}>
                <Sparkles className="h-5 w-5" />
                <span>Mulai Petualangan</span>
              </Button>
              <p className="mt-2.5 text-center text-[11px] text-playmu-navy/60">
                Punya kode kelas dari guru? Kamu bisa menautkannya nanti di dalam dashboard!
              </p>
            </div>
          </form>
        </Card>

        <p className="text-center text-xs text-playmu-navy/65">
          Kamu seorang guru?{" "}
          <Link
            href="/teacher/login"
            className="font-bold text-playmu-navy underline hover:text-playmu-gold-dark"
          >
            Masuk di Portal Guru
          </Link>
        </p>
      </div>
    </div>
  );
}
