"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  QrCode,
  ArrowRight,
  Sparkles,
  UserCheck,
  AlertCircle,
  ArrowLeft,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ArabesquePattern } from "@/components/decorations/ArabesquePattern";
import { SunIcon } from "@/components/decorations/SunIcon";
import { QrScannerModal } from "@/components/student/QrScannerModal";
import { createOrResumeStudentSession } from "@/actions/student-actions";

const STORAGE_KEY = "playmu_student_session";

interface StoredStudentSession {
  sessionId: string;
  studentName: string;
  classCode: string;
  className: string;
  gradeLevel: string;
}

export interface JoinClassClientProps {
  initialCode?: string;
}

export function JoinClassClient({ initialCode = "" }: JoinClassClientProps) {
  const router = useRouter();
  const [studentName, setStudentName] = useState("");
  const [classCode, setClassCode] = useState(initialCode.toUpperCase().slice(0, 6));
  const [savedSession, setSavedSession] = useState<StoredStudentSession | null>(null);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Cek sesi sebelumnya di localStorage untuk Auto-Resume
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StoredStudentSession;
        if (parsed?.sessionId && parsed?.studentName && parsed?.classCode) {
          setSavedSession(parsed);
        }
      }
    } catch {
      // Abaikan jika localStorage korup
    }
  }, []);

  const persistSessionAndRedirect = (data: {
    session: { id: string; student_name: string };
    classRoom: { name: string; grade_level: string };
    code: string;
  }) => {
    const payload: StoredStudentSession = {
      sessionId: data.session.id,
      studentName: data.session.student_name,
      classCode: data.code,
      className: data.classRoom.name,
      gradeLevel: data.classRoom.grade_level,
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    // Simpan juga di cookie agar Server Component (/adventure) dapat membaca sesi
    document.cookie = `playmu_session_id=${encodeURIComponent(data.session.id)}; path=/; max-age=604800; SameSite=Lax`;
    router.push("/adventure");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanName = studentName.trim();
    const cleanCode = classCode.trim().toUpperCase();

    if (!cleanName) {
      setError("Tuliskan nama lengkapmu terlebih dahulu.");
      return;
    }
    if (cleanCode.length < 4) {
      setError("Masukkan 6 digit kode kelas dari gurumu.");
      return;
    }

    setLoading(true);
    try {
      const res = await createOrResumeStudentSession(cleanCode, cleanName);
      if (!res.success || !res.data) {
        setError(res.error ?? "Gagal masuk ke kelas. Periksa kembali kode kelas.");
        setLoading(false);
        return;
      }

      const resultData = res.data as {
        session: { id: string; student_name: string };
        classRoom: { name: string; grade_level: string };
      };

      persistSessionAndRedirect({
        session: resultData.session,
        classRoom: resultData.classRoom,
        code: cleanCode,
      });
    } catch {
      setError("Terjadi gangguan koneksi. Coba beberapa saat lagi.");
      setLoading(false);
    }
  };

  const handleResume = async () => {
    if (!savedSession) return;
    setError(null);
    setLoading(true);

    try {
      const res = await createOrResumeStudentSession(
        savedSession.classCode,
        savedSession.studentName,
      );
      if (!res.success || !res.data) {
        // Jika kelas sudah tidak aktif, bersihkan sesi lama
        localStorage.removeItem(STORAGE_KEY);
        setSavedSession(null);
        setError(res.error ?? "Sesi sebelumnya sudah tidak aktif. Silakan masuk ulang.");
        setLoading(false);
        return;
      }

      const resultData = res.data as {
        session: { id: string; student_name: string };
        classRoom: { name: string; grade_level: string };
      };

      persistSessionAndRedirect({
        session: resultData.session,
        classRoom: resultData.classRoom,
        code: savedSession.classCode,
      });
    } catch {
      setError("Gagal melanjutkan sesi. Coba periksa koneksimu.");
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-playmu-cream px-4 py-10 text-playmu-navy">
      <ArabesquePattern className="fixed inset-0 h-full w-full text-playmu-navy opacity-20" />

      <div className="relative z-10 w-full max-w-md space-y-5">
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
            Masuk Petualangan
          </h1>
          <p className="mt-1.5 text-sm text-playmu-navy/75">
            Masukkan namamu dan 6 digit kode kelas dari guru, tanpa perlu password!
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
                  {savedSession.className} (Kelas {savedSession.gradeLevel}) • Kode:{" "}
                  <span className="font-mono font-bold">{savedSession.classCode}</span>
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
                      localStorage.removeItem(STORAGE_KEY);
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

        {/* Main Join Form */}
        <Card variant="white" className="border-playmu-cream-dark shadow-md">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="studentName"
                className="mb-1.5 block text-sm font-bold text-playmu-navy"
              >
                Nama Lengkapmu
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

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="classCode"
                  className="text-sm font-bold text-playmu-navy"
                >
                  Kode Akses Kelas (6 Digit)
                </label>
                <button
                  type="button"
                  onClick={() => setScannerOpen(true)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-playmu-sage-dark hover:underline cursor-pointer"
                >
                  <QrCode className="h-3.5 w-3.5" />
                  Scan QR Code
                </button>
              </div>
              <input
                id="classCode"
                type="text"
                value={classCode}
                onChange={(e) => setClassCode(e.target.value.toUpperCase())}
                placeholder="Contoh: MUH7A2"
                maxLength={6}
                required
                autoComplete="off"
                spellCheck={false}
                suppressHydrationWarning
                className="h-12 w-full rounded-xl border-2 border-playmu-sky-light bg-playmu-cream/40 px-4 text-center font-mono text-xl font-extrabold tracking-[0.25em] text-playmu-navy uppercase placeholder:text-sm placeholder:font-sans placeholder:font-normal placeholder:tracking-normal placeholder:text-playmu-navy/40 focus:border-playmu-navy focus:bg-white focus:outline-none transition-colors"
              />
            </div>

            <div className="pt-1 space-y-2.5">
              <Button type="submit" variant="gold" size="lg" block loading={loading}>
                <Sparkles className="h-5 w-5" />
                <span>Masuk ke Petualangan</span>
              </Button>

              <Button
                type="button"
                variant="sky"
                size="md"
                block
                onClick={() => setScannerOpen(true)}
              >
                <QrCode className="h-5 w-5" />
                <span>Scan QR Code dari Proyektor</span>
              </Button>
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

      {/* Modal QR Scanner */}
      <QrScannerModal
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onScanSuccess={(code) => {
          setClassCode(code);
          setScannerOpen(false);
          setError(null);
        }}
      />
    </div>
  );
}
