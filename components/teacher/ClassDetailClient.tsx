"use client";

import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Users,
  Trophy,
  Clock,
  Star,
  Copy,
  Check,
  FileSpreadsheet,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { ArabesquePattern } from "@/components/decorations/ArabesquePattern";
import { TeacherHeader } from "@/components/layout/TeacherHeader";
import { signOutTeacher } from "@/actions/auth-actions";
import type { Teacher } from "@/types/database";
import { useState } from "react";
import LiveClassroomRadar, {
  type RadarStudentSession,
} from "@/components/teacher/LiveClassroomRadar";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface ClassData {
  id: string;
  name: string;
  grade_level: string;
  access_code: string;
  is_active: boolean;
  created_at: string;
  totalChallenges?: number;
  student_sessions: RadarStudentSession[];
}

interface ClassDetailClientProps {
  teacher: Teacher;
  classData: ClassData;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function ClassDetailClient({
  teacher,
  classData,
}: ClassDetailClientProps) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const students = classData.student_sessions ?? [];

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(classData.access_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Abaikan jika clipboard diblokir
    }
  };

  const handleSignOut = async () => {
    await signOutTeacher();
    router.push("/");
    router.refresh();
  };

  const formatDate = (iso: string) => {
    return new Date(iso).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="relative min-h-screen bg-playmu-cream text-playmu-navy">
      <ArabesquePattern className="fixed inset-0 h-full w-full text-playmu-navy opacity-[0.06]" />
      <TeacherHeader teacherName={teacher.full_name} onSignOut={handleSignOut} />

      <main className="relative z-10 mx-auto max-w-5xl px-4 py-6 space-y-6">
        {/* Back & Header */}
        <div className="flex items-center gap-4 flex-wrap">
          <button
            onClick={() => router.push("/teacher/dashboard")}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-playmu-navy/70 hover:text-playmu-navy transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Dashboard
          </button>
          <div className="flex-1" />
          <Button
            variant="sky"
            size="sm"
            onClick={() => router.push(`/teacher/class/${classData.id}/reports`)}
          >
            <FileSpreadsheet className="h-4 w-4" />
            Rekapitulasi &amp; Ekspor Nilai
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
                Salin Kode ({classData.access_code})
              </>
            )}
          </Button>
        </div>

        {/* Class Info Card */}
        <Card variant="white">
          <CardHeader>
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <CardTitle className="text-xl">{classData.name}</CardTitle>
                <p className="text-xs font-medium text-playmu-navy/60 mt-0.5">
                  Jenjang {classData.grade_level} &middot; Kode:{" "}
                  <span className="font-mono font-bold tracking-wider">
                    {classData.access_code}
                  </span>
                </p>
              </div>
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  classData.is_active
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-red-100 text-red-600"
                }`}
              >
                {classData.is_active ? "Aktif" : "Nonaktif"}
              </span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-6 text-sm text-playmu-navy/70">
              <span className="flex items-center gap-1">
                <Users className="h-4 w-4" />
                {students.length} siswa
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                Dibuat {formatDate(classData.created_at)}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Live Classroom Radar (Real-time) */}
        <LiveClassroomRadar
          classId={classData.id}
          initialStudents={students}
          totalChallenges={classData.totalChallenges ?? 0}
        />

        {/* Student Table */}
        <div>
          <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
            <Users className="h-5 w-5" />
            Daftar Siswa
          </h2>

          {students.length === 0 ? (
            <Card variant="white" className="text-center py-10">
              <Users className="mx-auto h-10 w-10 text-playmu-navy/25 mb-2" />
              <p className="text-sm text-playmu-navy/60">
                Belum ada siswa yang bergabung ke kelas ini.
              </p>
            </Card>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-playmu-sky-light/50 bg-white shadow-sm">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-playmu-sky-light/40 text-left text-xs font-bold text-playmu-navy/70 uppercase tracking-wider">
                    <th className="px-4 py-3">#</th>
                    <th className="px-4 py-3">Nama Siswa</th>
                    <th className="px-4 py-3 text-center">
                      <Trophy className="inline h-3.5 w-3.5 mr-0.5" />
                      Poin
                    </th>
                    <th className="px-4 py-3 text-center">
                      <Star className="inline h-3.5 w-3.5 mr-0.5" />
                      XP
                    </th>
                    <th className="px-4 py-3 text-center">Level</th>
                    <th className="px-4 py-3">Terakhir Aktif</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-playmu-sky-light/30">
                  {students.map((s, idx) => (
                    <tr
                      key={s.id}
                      className="hover:bg-playmu-cream/50 transition-colors"
                    >
                      <td className="px-4 py-3 text-xs text-playmu-navy/50 font-mono">
                        {idx + 1}
                      </td>
                      <td className="px-4 py-3 font-semibold">{s.student_name}</td>
                      <td className="px-4 py-3 text-center font-bold text-playmu-gold-dark">
                        {s.total_points.toLocaleString("id-ID")}
                      </td>
                      <td className="px-4 py-3 text-center font-bold text-playmu-sage-dark">
                        {s.total_xp.toLocaleString("id-ID")}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="inline-flex items-center justify-center h-7 w-7 rounded-full bg-playmu-navy text-white text-xs font-bold">
                          {s.current_level}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-playmu-navy/60">
                        {formatDate(s.last_active_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
