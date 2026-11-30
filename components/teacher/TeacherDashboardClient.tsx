"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Copy,
  Check,
  Users,
  BookOpen,
  TrendingUp,
  ToggleLeft,
  ToggleRight,
  Eye,
  GraduationCap,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/Card";
import { ArabesquePattern } from "@/components/decorations/ArabesquePattern";
import { TeacherHeader } from "@/components/layout/TeacherHeader";
import { signOutTeacher } from "@/actions/auth-actions";
import { toggleClassStatus } from "@/actions/dashboard-actions";
import CreateClassModal from "@/components/teacher/CreateClassModal";
import type { Teacher } from "@/types/database";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface ClassWithStudents {
  id: string;
  name: string;
  grade_level: string;
  access_code: string;
  is_active: boolean;
  created_at: string;
  student_sessions: { count: number }[];
}

interface DashboardStats {
  totalClasses: number;
  totalStudents: number;
  avgCompletionRate: number;
}

interface TeacherDashboardClientProps {
  teacher: Teacher;
  classes: ClassWithStudents[];
  stats: DashboardStats;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function TeacherDashboardClient({
  teacher,
  classes,
  stats,
}: TeacherDashboardClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyCode = async (classId: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(classId);
      setTimeout(() => setCopiedId((prev) => (prev === classId ? null : prev)), 2000);
    } catch {
      // Abaikan jika clipboard diblokir
    }
  };

  const handleSignOut = async () => {
    await signOutTeacher();
    router.push("/");
    router.refresh();
  };

  const handleToggleStatus = async (classId: string, newStatus: boolean) => {
    startTransition(async () => {
      await toggleClassStatus(classId, newStatus);
      router.refresh();
    });
  };

  const getStudentCount = (cls: ClassWithStudents) => {
    return cls.student_sessions?.[0]?.count ?? 0;
  };

  return (
    <div className="relative min-h-screen bg-playmu-cream text-playmu-navy">
      <ArabesquePattern className="fixed inset-0 h-full w-full text-playmu-navy opacity-[0.06]" />
      <TeacherHeader teacherName={teacher.full_name} onSignOut={handleSignOut} />

      <main className="relative z-10 mx-auto max-w-6xl px-4 py-6 space-y-6">
        {/* ── Greeting ───────────────────────────────────── */}
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">
            Assalamu&apos;alaikum, {teacher.full_name.split(" ")[0]}! 👋
          </h1>
          <p className="mt-1 text-sm text-playmu-navy/70">
            {teacher.school_name
              ? `${teacher.school_name} — `
              : ""}
            Dashboard Guru PlayMU
          </p>
        </div>

        {/* ── Stats Cards ────────────────────────────────── */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card variant="sky" hoverable className="text-center">
            <div className="flex flex-col items-center gap-1">
              <BookOpen className="h-7 w-7 text-playmu-navy" />
              <span className="text-3xl font-extrabold">{stats.totalClasses}</span>
              <span className="text-xs font-semibold text-playmu-navy/70">Kelas Aktif</span>
            </div>
          </Card>
          <Card variant="sage" hoverable className="text-center">
            <div className="flex flex-col items-center gap-1">
              <Users className="h-7 w-7 text-playmu-navy" />
              <span className="text-3xl font-extrabold">{stats.totalStudents}</span>
              <span className="text-xs font-semibold text-playmu-navy/70">Total Siswa</span>
            </div>
          </Card>
          <Card variant="cream" hoverable className="text-center">
            <div className="flex flex-col items-center gap-1">
              <TrendingUp className="h-7 w-7 text-playmu-navy" />
              <span className="text-3xl font-extrabold">{stats.avgCompletionRate}%</span>
              <span className="text-xs font-semibold text-playmu-navy/70">Rata-rata Penyelesaian</span>
            </div>
          </Card>
        </div>

        {/* ── Class List Header ──────────────────────────── */}
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <GraduationCap className="h-5 w-5" />
            Daftar Kelas
          </h2>
          <Button
            variant="navy"
            size="sm"
            onClick={() => setShowCreateModal(true)}
          >
            <Plus className="h-4 w-4" />
            Buat Kelas Baru
          </Button>
        </div>

        {/* ── Class Cards ────────────────────────────────── */}
        {classes.length === 0 ? (
          <Card variant="white" className="text-center py-12">
            <BookOpen className="mx-auto h-12 w-12 text-playmu-navy/30 mb-3" />
            <p className="text-sm text-playmu-navy/60 font-medium">
              Belum ada kelas. Klik <strong>&quot;Buat Kelas Baru&quot;</strong> untuk memulai.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {classes.map((cls) => (
              <Card
                key={cls.id}
                variant="white"
                hoverable
                className={`transition-opacity ${!cls.is_active ? "opacity-60" : ""}`}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle>{cls.name}</CardTitle>
                      <p className="mt-0.5 text-xs font-semibold text-playmu-navy/60">
                        Jenjang {cls.grade_level}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        cls.is_active
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-red-100 text-red-600"
                      }`}
                    >
                      {cls.is_active ? "Aktif" : "Nonaktif"}
                    </span>
                  </div>
                </CardHeader>

                <CardContent>
                  {/* Access code display */}
                  <div className="mt-1 flex items-center gap-2">
                    <span className="text-xs font-medium text-playmu-navy/60">Kode Akses:</span>
                    <span className="rounded-lg bg-playmu-cream px-3 py-1 font-mono text-lg font-extrabold tracking-[0.2em] text-playmu-navy">
                      {cls.access_code}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-playmu-navy/60">
                    <Users className="mr-1 inline-block h-3.5 w-3.5" />
                    {getStudentCount(cls)} siswa terdaftar
                  </p>
                </CardContent>

                <CardFooter className="flex-wrap gap-2">
                  {/* Copy Code Button */}
                  <Button
                    variant="gold"
                    size="sm"
                    onClick={() => handleCopyCode(cls.id, cls.access_code)}
                    disabled={!cls.is_active}
                  >
                    {copiedId === cls.id ? (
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
                  {/* Detail */}
                  <Button
                    variant="sky"
                    size="sm"
                    onClick={() => router.push(`/teacher/class/${cls.id}`)}
                  >
                    <Eye className="h-4 w-4" />
                    Detail
                  </Button>
                  {/* Toggle */}
                  <button
                    onClick={() => handleToggleStatus(cls.id, !cls.is_active)}
                    disabled={isPending}
                    className="ml-auto flex items-center gap-1 text-xs font-semibold text-playmu-navy/60 hover:text-playmu-navy transition-colors cursor-pointer disabled:opacity-40"
                    title={cls.is_active ? "Nonaktifkan kelas" : "Aktifkan kelas"}
                  >
                    {cls.is_active ? (
                      <ToggleRight className="h-5 w-5 text-emerald-600" />
                    ) : (
                      <ToggleLeft className="h-5 w-5 text-red-400" />
                    )}
                  </button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </main>

      {/* ── Modals ────────────────────────────────────── */}
      <CreateClassModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
      />
    </div>
  );
}
