"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  GraduationCap,
  LogIn,
  UserPlus,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ArabesquePattern } from "@/components/decorations/ArabesquePattern";
import { SunIcon } from "@/components/decorations/SunIcon";
import { signInTeacher, signUpTeacher } from "@/actions/auth-actions";

export default function TeacherLoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);

    try {
      const result =
        mode === "login"
          ? await signInTeacher(null, formData)
          : await signUpTeacher(null, formData);

      if (!result.success) {
        setError(result.error ?? "Autentikasi gagal. Periksa kembali data Anda.");
        setLoading(false);
        return;
      }

      if (mode === "register") {
        setSuccessMsg(
          "Pendaftaran berhasil! Mengarahkan ke Dashboard Guru...",
        );
      }

      window.location.assign("/teacher/dashboard");
    } catch {
      setError("Terjadi kesalahan koneksi. Silakan coba lagi.");
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-playmu-cream px-4 py-10 text-playmu-navy">
      <ArabesquePattern className="fixed inset-0 h-full w-full text-playmu-navy opacity-20" />

      <div className="relative z-10 w-full max-w-md space-y-5">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-playmu-navy/75 hover:text-playmu-navy transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Beranda
        </Link>

        {/* Header */}
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-playmu-navy shadow-md">
            <SunIcon size={34} className="text-playmu-gold" />
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-playmu-sky-light px-3 py-1 text-xs font-bold text-playmu-navy">
            <GraduationCap className="h-3.5 w-3.5" />
            Portal Guru PlayMU
          </div>
          <h1 className="mt-2 text-2xl font-extrabold text-playmu-navy sm:text-3xl">
            {mode === "login" ? "Masuk Akun Guru" : "Daftar Akun Guru Baru"}
          </h1>
          <p className="mt-1 text-sm text-playmu-navy/75">
            {mode === "login"
              ? "Kelola kelas, pantau progres siswa, dan buat tantangan kuis."
              : "Buat akun guru untuk mulai mengelola kelas PAI & Kemuhammadiyahan."}
          </p>
        </div>

        {/* Mode Tabs */}
        <div className="grid grid-cols-2 gap-2 rounded-2xl bg-white/80 p-1.5 shadow-sm border border-playmu-cream-dark">
          <button
            type="button"
            suppressHydrationWarning
            onClick={() => {
              setMode("login");
              setError(null);
              setSuccessMsg(null);
            }}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-bold transition-colors cursor-pointer ${
              mode === "login"
                ? "bg-playmu-navy text-white shadow-sm"
                : "text-playmu-navy/70 hover:text-playmu-navy"
            }`}
          >
            <LogIn className="h-4 w-4" />
            Masuk
          </button>
          <button
            type="button"
            suppressHydrationWarning
            onClick={() => {
              setMode("register");
              setError(null);
              setSuccessMsg(null);
            }}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-bold transition-colors cursor-pointer ${
              mode === "register"
                ? "bg-playmu-navy text-white shadow-sm"
                : "text-playmu-navy/70 hover:text-playmu-navy"
            }`}
          >
            <UserPlus className="h-4 w-4" />
            Daftar Baru
          </button>
        </div>

        {/* Auth Form Card */}
        <Card variant="white" className="border-playmu-cream-dark shadow-md">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {successMsg && (
              <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {mode === "register" && (
              <>
                <div>
                  <label
                    htmlFor="fullName"
                    className="mb-1.5 block text-sm font-bold text-playmu-navy"
                  >
                    Nama Lengkap &amp; Gelar
                  </label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    required
                    suppressHydrationWarning
                    placeholder="Contoh: Ust. Budi Santoso, S.Pd.I"
                    className="h-11 w-full rounded-xl border-2 border-playmu-sky-light bg-playmu-cream/40 px-3.5 text-sm font-medium text-playmu-navy placeholder:text-playmu-navy/40 focus:border-playmu-navy focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="schoolName"
                    className="mb-1.5 block text-sm font-bold text-playmu-navy"
                  >
                    Nama Sekolah (Opsional)
                  </label>
                  <input
                    id="schoolName"
                    name="schoolName"
                    type="text"
                    suppressHydrationWarning
                    placeholder="Contoh: SMP Muhammadiyah 1"
                    className="h-11 w-full rounded-xl border-2 border-playmu-sky-light bg-playmu-cream/40 px-3.5 text-sm font-medium text-playmu-navy placeholder:text-playmu-navy/40 focus:border-playmu-navy focus:bg-white focus:outline-none"
                  />
                </div>
              </>
            )}

            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-sm font-bold text-playmu-navy"
              >
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                suppressHydrationWarning
                placeholder="guru@sekolah.sch.id"
                className="h-11 w-full rounded-xl border-2 border-playmu-sky-light bg-playmu-cream/40 px-3.5 text-sm font-medium text-playmu-navy placeholder:text-playmu-navy/40 focus:border-playmu-navy focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-bold text-playmu-navy"
              >
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                minLength={6}
                suppressHydrationWarning
                placeholder="Minimal 6 karakter"
                className="h-11 w-full rounded-xl border-2 border-playmu-sky-light bg-playmu-cream/40 px-3.5 text-sm font-medium text-playmu-navy placeholder:text-playmu-navy/40 focus:border-playmu-navy focus:bg-white focus:outline-none"
              />
            </div>

            <Button type="submit" variant="navy" size="lg" block loading={loading}>
              {mode === "login" ? (
                <>
                  <LogIn className="h-5 w-5" />
                  <span>Masuk ke Dashboard</span>
                </>
              ) : (
                <>
                  <UserPlus className="h-5 w-5" />
                  <span>Daftar &amp; Masuk</span>
                </>
              )}
            </Button>
          </form>
        </Card>

        <p className="text-center text-xs text-playmu-navy/65">
          Siswa mau masuk kelas?{" "}
          <Link
            href="/join"
            className="font-bold text-playmu-navy underline hover:text-playmu-gold-dark"
          >
            Mulai Petualangan Siswa
          </Link>
        </p>
      </div>
    </div>
  );
}
