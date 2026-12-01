"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Download,
  Search,
  BarChart3,
  AlertCircle,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ArabesquePattern } from "@/components/decorations/ArabesquePattern";
import { TeacherHeader } from "@/components/layout/TeacherHeader";
import { signOutTeacher } from "@/actions/auth-actions";
import { downloadClassReportCsv, type ReportCsvRow } from "@/lib/export-csv";
import { cn } from "@/lib/utils";
import type { GateType, Teacher } from "@/types/database";
import type { RadarStudentSession } from "@/components/teacher/LiveClassroomRadar";

type GateFilter = "all" | GateType;

interface ReportChallenge {
  id: string;
  question: string;
  challenge_type: string;
  points_reward: number;
}

interface ReportModule {
  id: string;
  title: string;
  gate: GateType;
  grade_level: string;
  challenges: ReportChallenge[];
}

interface ReportClassData {
  id: string;
  name: string;
  grade_level: string;
  access_code: string;
  is_active: boolean;
  created_at: string;
  student_sessions: RadarStudentSession[];
}

interface ClassReportsClientProps {
  teacher: Teacher;
  classData: ReportClassData;
  modules: ReportModule[];
}

function formatDuration(startIso: string, endIso: string, hasSubmissions: boolean): string {
  if (!hasSubmissions) return "-";
  const start = new Date(startIso).getTime();
  const end = new Date(endIso).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return "< 1 mnt";
  const mins = Math.round((end - start) / 60_000);
  if (mins < 1) return "< 1 mnt";
  if (mins < 60) return `${mins} mnt`;
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem > 0 ? `${hrs} jam ${rem} mnt` : `${hrs} jam`;
}

export default function ClassReportsClient({
  teacher,
  classData,
  modules,
}: ClassReportsClientProps) {
  const router = useRouter();
  const [gateFilter, setGateFilter] = useState<GateFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const handleSignOut = async () => {
    await signOutTeacher();
    router.push("/");
    router.refresh();
  };

  // Petakan tantangan sesuai filter gerbang
  const filteredModules = useMemo(
    () =>
      gateFilter === "all"
        ? modules
        : modules.filter((m) => m.gate === gateFilter),
    [modules, gateFilter]
  );

  const allowedChallengeIds = useMemo(
    () => new Set(filteredModules.flatMap((m) => m.challenges.map((c) => c.id))),
    [filteredModules]
  );

  const totalGateChallenges = allowedChallengeIds.size;

  // Hitung baris rekapitulasi siswa
  const studentRows = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const sessions = classData.student_sessions ?? [];

    const filteredStudents = query
      ? sessions.filter((s) => s.student_name.toLowerCase().includes(query))
      : sessions;

    return filteredStudents.map((s, idx) => {
      const allSubs = s.student_submissions ?? [];
      const subs =
        gateFilter === "all"
          ? allSubs
          : allSubs.filter((sub) => allowedChallengeIds.has(sub.challenge_id));

      const totalAttempts = subs.reduce(
        (sum, sub) => sum + (sub.attempt_count || 1),
        0
      );
      const completedUnique = new Set(
        subs.filter((sub) => sub.is_correct).map((sub) => sub.challenge_id)
      ).size;

      const gatePoints =
        gateFilter === "all"
          ? s.total_points
          : subs
              .filter((sub) => sub.is_correct)
              .reduce((sum, sub) => sum + (sub.earned_points || 0), 0);

      const isCompleted =
        totalGateChallenges > 0 && completedUnique >= totalGateChallenges;
      const missionStatus = isCompleted
        ? `Lulus (${completedUnique}/${totalGateChallenges})`
        : subs.length > 0
          ? `Proses (${completedUnique}/${totalGateChallenges})`
          : "Belum Mulai";

      const row: ReportCsvRow & {
        id: string;
        isCompleted: boolean;
        hasStarted: boolean;
      } = {
        id: s.id,
        no: idx + 1,
        studentName: s.student_name,
        gradeLevel: classData.grade_level,
        totalPoints: gatePoints,
        totalXp: s.total_xp,
        totalAttempts,
        completionDuration: formatDuration(
          s.created_at,
          s.last_active_at,
          subs.length > 0
        ),
        missionStatus,
        isCompleted,
        hasStarted: subs.length > 0,
      };
      return row;
    });
  }, [
    classData.student_sessions,
    classData.grade_level,
    searchQuery,
    gateFilter,
    allowedChallengeIds,
    totalGateChallenges,
  ]);

  // Analisis Butir Soal Sederhana (Item Analysis): soal dengan jawaban salah terbanyak
  const itemAnalysis = useMemo(() => {
    const statsMap = new Map<
      string,
      {
        challengeId: string;
        question: string;
        moduleTitle: string;
        gate: GateType;
        wrongCount: number;
        totalAttempts: number;
      }
    >();

    for (const mod of filteredModules) {
      for (const ch of mod.challenges) {
        statsMap.set(ch.id, {
          challengeId: ch.id,
          question: ch.question,
          moduleTitle: mod.title,
          gate: mod.gate,
          wrongCount: 0,
          totalAttempts: 0,
        });
      }
    }

    for (const s of classData.student_sessions ?? []) {
      for (const sub of s.student_submissions ?? []) {
        const entry = statsMap.get(sub.challenge_id);
        if (!entry) continue;
        const attempts = sub.attempt_count || 1;
        entry.totalAttempts += attempts;
        if (!sub.is_correct) {
          entry.wrongCount += attempts;
        } else if (attempts > 1) {
          // Percobaan sebelumnya yang salah sebelum akhirnya benar
          entry.wrongCount += attempts - 1;
        }
      }
    }

    return Array.from(statsMap.values())
      .filter((item) => item.totalAttempts > 0 && item.wrongCount > 0)
      .sort((a, b) => b.wrongCount - a.wrongCount)
      .slice(0, 6);
  }, [filteredModules, classData.student_sessions]);

  const handleExportCsv = () => {
    const gateLabel =
      gateFilter === "all"
        ? "Semua Gerbang (Al-Islam & Kemuhammadiyahan)"
        : gateFilter === "al_islam"
          ? "Gerbang Al-Islam"
          : "Gerbang Kemuhammadiyahan";

    downloadClassReportCsv(
      {
        schoolName: teacher.school_name || "SMP Muhammadiyah",
        className: classData.name,
        gradeLevel: classData.grade_level,
        gateLabel,
        exportedAt: new Date().toLocaleDateString("id-ID", {
          day: "numeric",
          month: "long",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
      studentRows
    );
  };

  return (
    <div className="relative min-h-screen bg-playmu-cream text-playmu-navy">
      <ArabesquePattern className="fixed inset-0 h-full w-full text-playmu-navy opacity-[0.06]" />
      <TeacherHeader teacherName={teacher.full_name} onSignOut={handleSignOut} />

      <main className="relative z-10 mx-auto max-w-6xl px-4 py-6 space-y-6">
        {/* Top Navigation & Export */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => router.push(`/teacher/class/${classData.id}`)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-playmu-navy/70 hover:text-playmu-navy transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Detail Kelas
          </button>

          <Button
            variant="gold"
            size="md"
            onClick={handleExportCsv}
            disabled={studentRows.length === 0}
          >
            <Download className="h-4 w-4" />
            <span>Unduh Laporan Nilai (CSV/Excel)</span>
          </Button>
        </div>

        {/* Header Card */}
        <Card variant="white">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <FileSpreadsheet className="h-5 w-5 text-playmu-sage-dark" />
                  <CardTitle className="text-xl">
                    Rekapitulasi Nilai &amp; Analisis Soal
                  </CardTitle>
                </div>
                <p className="mt-1 text-xs font-medium text-playmu-navy/65">
                  {teacher.school_name || "SMP Muhammadiyah"} &bull;{" "}
                  <strong>{classData.name}</strong> (Jenjang {classData.grade_level})
                </p>
              </div>
              <Badge variant="sky">
                {studentRows.length} Siswa Ditampilkan
              </Badge>
            </div>
          </CardHeader>

          {/* Filter & Search Bar */}
          <CardContent className="pt-0">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-t border-playmu-sky-light/40 pt-4">
              {/* Gate Filter */}
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { value: "all", label: "Semua Gerbang" },
                    { value: "al_islam", label: "Al-Islam" },
                    { value: "kemuhammadiyahan", label: "Kemuhammadiyahan" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.value}
                    type="button"
                    onClick={() => setGateFilter(tab.value)}
                    className={cn(
                      "rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer",
                      gateFilter === tab.value
                        ? "bg-playmu-navy text-white shadow-sm"
                        : "bg-playmu-cream text-playmu-navy/75 hover:bg-playmu-sky-light/50"
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Search Input */}
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-playmu-navy/40" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama siswa..."
                  className="h-9 w-full rounded-xl border border-playmu-sky-light bg-playmu-cream/40 pl-9 pr-3 text-xs font-medium text-playmu-navy placeholder:text-playmu-navy/40 focus:border-playmu-navy focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabel Data Hasil Siswa */}
        <div className="overflow-x-auto rounded-2xl border border-playmu-sky-light/60 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-playmu-sky-light/40 text-left text-xs font-bold uppercase tracking-wider text-playmu-navy/70">
                <th className="px-4 py-3">No</th>
                <th className="px-4 py-3">Nama Siswa</th>
                <th className="px-4 py-3 text-center">Jenjang</th>
                <th className="px-4 py-3 text-center">Total Poin</th>
                <th className="px-4 py-3 text-center">Akumulasi XP</th>
                <th className="px-4 py-3 text-center">Jumlah Percobaan</th>
                <th className="px-4 py-3 text-center">Waktu Penyelesaian</th>
                <th className="px-4 py-3">Status Kelulusan Misi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-playmu-sky-light/30">
              {studentRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-10 text-center text-sm text-playmu-navy/60"
                  >
                    Tidak ada data siswa yang cocok dengan filter saat ini.
                  </td>
                </tr>
              ) : (
                studentRows.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-playmu-cream/40 transition-colors"
                  >
                    <td className="px-4 py-3 text-xs font-mono text-playmu-navy/60">
                      {row.no}
                    </td>
                    <td className="px-4 py-3 font-bold text-playmu-navy">
                      {row.studentName}
                    </td>
                    <td className="px-4 py-3 text-center text-xs font-semibold">
                      Kelas {row.gradeLevel}
                    </td>
                    <td className="px-4 py-3 text-center font-extrabold text-playmu-gold-dark">
                      {row.totalPoints.toLocaleString("id-ID")}
                    </td>
                    <td className="px-4 py-3 text-center font-bold text-playmu-sage-dark">
                      {row.totalXp.toLocaleString("id-ID")}
                    </td>
                    <td className="px-4 py-3 text-center font-semibold">
                      {row.totalAttempts}x
                    </td>
                    <td className="px-4 py-3 text-center text-xs text-playmu-navy/70">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-playmu-navy/40" />
                        {row.completionDuration}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          row.isCompleted
                            ? "success"
                            : row.hasStarted
                              ? "gold"
                              : "sky"
                        }
                      >
                        {row.isCompleted && (
                          <CheckCircle2 className="mr-1 inline h-3 w-3" />
                        )}
                        {row.missionStatus}
                      </Badge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Analisis Butir Soal Sederhana (Item Analysis) */}
        <Card variant="white">
          <CardHeader>
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-playmu-gold-dark" />
              <CardTitle className="text-lg">
                Analisis Butir Soal (Perlu Perhatian / Remedial)
              </CardTitle>
            </div>
            <p className="text-xs text-playmu-navy/65">
              Daftar soal dengan jumlah jawaban salah terbanyak di kelas ini.
            </p>
          </CardHeader>
          <CardContent>
            {itemAnalysis.length === 0 ? (
              <div className="rounded-xl border border-dashed border-playmu-navy/20 bg-playmu-cream/40 p-6 text-center text-sm text-playmu-navy/60">
                Belum ada catatan kesalahan soal pada filter gerbang ini.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {itemAnalysis.map((item) => {
                  const wrongPct = Math.round(
                    (item.wrongCount / item.totalAttempts) * 100
                  );
                  return (
                    <div
                      key={item.challengeId}
                      className="rounded-xl border border-orange-200 bg-orange-50/50 p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Badge
                          variant={
                            item.gate === "al_islam" ? "navy" : "sage"
                          }
                        >
                          {item.gate === "al_islam"
                            ? "Al-Islam"
                            : "Kemuhammadiyahan"}
                        </Badge>
                        <span className="inline-flex items-center gap-1 text-xs font-extrabold text-orange-700">
                          <AlertCircle className="h-3.5 w-3.5" />
                          {item.wrongCount} salah ({wrongPct}%)
                        </span>
                      </div>
                      <p className="mt-2 text-sm font-bold text-playmu-navy line-clamp-2">
                        {item.question}
                      </p>
                      <p className="mt-1 text-[11px] text-playmu-navy/60">
                        Modul: {item.moduleTitle} &bull; Total percobaan:{" "}
                        {item.totalAttempts}x
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
