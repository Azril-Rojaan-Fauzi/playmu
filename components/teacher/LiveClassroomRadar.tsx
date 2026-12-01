"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Clock,
  Radio,
  Swords,
  TrendingUp,
  Users,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { cn } from "@/lib/utils";

export interface RadarSubmission {
  id: string;
  challenge_id: string;
  is_correct: boolean;
  attempt_count: number;
  earned_points: number;
  completed_at: string;
}

export interface RadarStudentSession {
  id: string;
  student_name: string;
  total_points: number;
  total_xp: number;
  current_level: number;
  last_active_at: string;
  created_at: string;
  student_submissions?: RadarSubmission[];
}

interface LiveClassroomRadarProps {
  classId: string;
  initialStudents: RadarStudentSession[];
  totalChallenges: number;
}

type ActivityStatus = "reading" | "quiz" | "finished";

const STUCK_IDLE_MS = 3 * 60 * 1000; // 3 menit

function evaluateStudentRadar(
  student: RadarStudentSession,
  totalChallenges: number,
  nowMs: number
) {
  const submissions = student.student_submissions ?? [];
  const completedIds = new Set(
    submissions.filter((s) => s.is_correct).map((s) => s.challenge_id)
  );
  const completedCount = completedIds.size;
  const progressPct =
    totalChallenges > 0
      ? Math.min(100, Math.round((completedCount / totalChallenges) * 100))
      : 0;

  const isFinished = totalChallenges > 0 && completedCount >= totalChallenges;

  const status: ActivityStatus = isFinished
    ? "finished"
    : submissions.length > 0
      ? "quiz"
      : "reading";

  // Deteksi Stuck Alert jika belum selesai misi
  let isStuck = false;
  let stuckReason = "";

  if (!isFinished) {
    // 1. Salah menjawab soal yang sama >= 3 kali
    const wrongCounts = new Map<string, number>();
    for (const sub of submissions) {
      if (!sub.is_correct && !completedIds.has(sub.challenge_id)) {
        const nextCount = Math.max(
          (wrongCounts.get(sub.challenge_id) ?? 0) + 1,
          sub.attempt_count || 1
        );
        wrongCounts.set(sub.challenge_id, nextCount);
        if (nextCount >= 3) {
          isStuck = true;
          stuckReason = "Salah ≥ 3x pada soal yang sama";
          break;
        }
      }
    }

    // 2. Tidak berpindah aktivitas > 3 menit (hanya dicek di client setelah mount)
    if (!isStuck && nowMs > 0) {
      const lastActiveMs = new Date(student.last_active_at).getTime();
      if (!Number.isNaN(lastActiveMs) && nowMs - lastActiveMs > STUCK_IDLE_MS) {
        isStuck = true;
        stuckReason = "Diam / belum berpindah > 3 menit";
      }
    }
  }

  return {
    completedCount,
    progressPct,
    status,
    isStuck,
    stuckReason,
  };
}

export default function LiveClassroomRadar({
  classId,
  initialStudents,
  totalChallenges,
}: LiveClassroomRadarProps) {
  const [students, setStudents] = useState<RadarStudentSession[]>(initialStudents);
  const [isConnected, setIsConnected] = useState(false);
  const [nowMs, setNowMs] = useState(0);

  // Sinkronkan jika props initialStudents berubah (mis. router.refresh)
  useEffect(() => {
    setStudents(initialStudents);
  }, [initialStudents]);

  // Tick tiap 15 detik agar deteksi idle > 3 menit akurat secara real-time
  useEffect(() => {
    setNowMs(Date.now());
    const timer = setInterval(() => setNowMs(Date.now()), 15_000);
    return () => clearInterval(timer);
  }, []);

  // Langganan Supabase Realtime Channel untuk student_sessions & student_submissions
  useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel(`classroom-radar-${classId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "student_sessions",
          filter: `class_id=eq.${classId}`,
        },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const incoming = payload.new as RadarStudentSession;
            setStudents((prev) => {
              if (prev.some((s) => s.id === incoming.id)) return prev;
              return [{ ...incoming, student_submissions: [] }, ...prev];
            });
          } else if (payload.eventType === "UPDATE") {
            const updated = payload.new as RadarStudentSession;
            setStudents((prev) =>
              prev.map((s) =>
                s.id === updated.id
                  ? { ...s, ...updated, student_submissions: s.student_submissions }
                  : s
              )
            );
          } else if (payload.eventType === "DELETE") {
            const removed = payload.old as { id?: string };
            if (removed?.id) {
              setStudents((prev) => prev.filter((s) => s.id !== removed.id));
            }
          }
        }
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "student_submissions",
        },
        (payload) => {
          const newSub = payload.new as RadarSubmission & {
            student_session_id: string;
          };
          setStudents((prev) =>
            prev.map((s) => {
              if (s.id !== newSub.student_session_id) return s;
              const existing = s.student_submissions ?? [];
              if (existing.some((sub) => sub.id === newSub.id)) return s;
              return {
                ...s,
                last_active_at: newSub.completed_at || new Date().toISOString(),
                student_submissions: [newSub, ...existing],
              };
            })
          );
        }
      )
      .subscribe((status) => {
        setIsConnected(status === "SUBSCRIBED");
      });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [classId]);

  // Hitung evaluasi tiap siswa & statistik kelas
  const evaluated = useMemo(
    () =>
      students.map((student) => ({
        student,
        ...evaluateStudentRadar(student, totalChallenges, nowMs),
      })),
    [students, totalChallenges, nowMs]
  );

  const stats = useMemo(() => {
    const activeCount = evaluated.length;
    const stuckCount = evaluated.filter((e) => e.isStuck).length;
    const avgProgress =
      activeCount > 0
        ? Math.round(
            evaluated.reduce((sum, e) => sum + e.progressPct, 0) / activeCount
          )
        : 0;

    // Rata-rata waktu penyelesaian (menit) untuk siswa yang sudah mengerjakan misi
    const durationsMin = evaluated
      .filter((e) => (e.student.student_submissions?.length ?? 0) > 0)
      .map((e) => {
        const start = new Date(e.student.created_at).getTime();
        const end = new Date(e.student.last_active_at).getTime();
        return Math.max(1, Math.round((end - start) / 60_000));
      })
      .filter((m) => !Number.isNaN(m));

    const avgMinutes =
      durationsMin.length > 0
        ? Math.round(
            durationsMin.reduce((a, b) => a + b, 0) / durationsMin.length
          )
        : null;

    return { activeCount, stuckCount, avgProgress, avgMinutes };
  }, [evaluated]);

  return (
    <section className="space-y-4">
      {/* Header Radar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-playmu-navy text-playmu-gold shadow-sm">
            <Radio className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-playmu-navy">
              Live Classroom Radar
            </h2>
            <p className="text-xs text-playmu-navy/65">
              Pantauan aktivitas siswa &amp; deteksi butuh pendampingan secara real-time
            </p>
          </div>
        </div>

        <Badge variant={isConnected ? "success" : "gold"} dot>
          {isConnected ? "Live Realtime Aktif" : "Menghubungkan..."}
        </Badge>
      </div>

      {/* Ringkasan Statistik Radar */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Card variant="white" className="p-4 border-playmu-sky-light">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-playmu-sky-light text-playmu-navy">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-playmu-navy/60">
                Siswa Aktif
              </p>
              <p className="text-xl font-extrabold text-playmu-navy">
                {stats.activeCount}
                {stats.stuckCount > 0 && (
                  <span className="ml-2 text-xs font-bold text-orange-600">
                    ({stats.stuckCount} butuh bantuan)
                  </span>
                )}
              </p>
            </div>
          </div>
        </Card>

        <Card variant="white" className="p-4 border-playmu-sky-light">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-playmu-sage-soft text-playmu-sage-dark">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-playmu-navy/60">
                Rata-rata Kemajuan
              </p>
              <div className="mt-1 flex items-center gap-2">
                <ProgressBar value={stats.avgProgress} size="sm" className="flex-1" />
                <span className="text-sm font-extrabold text-playmu-navy">
                  {stats.avgProgress}%
                </span>
              </div>
            </div>
          </div>
        </Card>

        <Card variant="white" className="p-4 border-playmu-sky-light">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-playmu-navy/60">
                Rata-rata Waktu
              </p>
              <p className="text-xl font-extrabold text-playmu-navy">
                {stats.avgMinutes !== null ? `${stats.avgMinutes} mnt` : "-"}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Grid Kartu Siswa Real-time */}
      {evaluated.length === 0 ? (
        <Card variant="white" className="py-10 text-center">
          <Activity className="mx-auto mb-2 h-9 w-9 text-playmu-navy/25" />
          <p className="text-sm font-medium text-playmu-navy/65">
            Menunggu siswa menautkan kode kelas untuk muncul di radar langsung...
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {evaluated.map(({ student, completedCount, progressPct, status, isStuck, stuckReason }) => {
            const statusConfig =
              status === "finished"
                ? {
                    label: "Selesai Misi",
                    Icon: CheckCircle2,
                    cardClass: "border-playmu-sage bg-playmu-sage-soft/40",
                    badgeClass: "bg-playmu-sage-dark text-white",
                  }
                : status === "quiz"
                  ? {
                      label: "Mengerjakan Kuis",
                      Icon: Swords,
                      cardClass: "border-playmu-gold bg-amber-50/60",
                      badgeClass: "bg-playmu-gold text-playmu-navy-dark",
                    }
                  : {
                      label: "Aktif Membaca",
                      Icon: BookOpen,
                      cardClass: "border-playmu-sky bg-playmu-sky-light/40",
                      badgeClass: "bg-playmu-navy text-white",
                    };

            const StatusIcon = statusConfig.Icon;

            return (
              <div
                key={student.id}
                className={cn(
                  "rounded-2xl border-2 p-4 shadow-sm transition-all",
                  isStuck
                    ? "animate-pulse border-orange-400 bg-orange-50/90 ring-2 ring-orange-300/60"
                    : statusConfig.cardClass
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-extrabold text-playmu-navy">
                      {student.student_name}
                    </h3>
                    <p className="text-[11px] font-semibold text-playmu-navy/65">
                      Lv.{student.current_level} &bull; {student.total_points} Poin
                    </p>
                  </div>

                  <span
                    className={cn(
                      "inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold",
                      statusConfig.badgeClass
                    )}
                  >
                    <StatusIcon className="h-3 w-3" />
                    {statusConfig.label}
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="mt-3 space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-bold text-playmu-navy/75">
                    <span>Progres Misi</span>
                    <span>
                      {completedCount}/{totalChallenges} ({progressPct}%)
                    </span>
                  </div>
                  <ProgressBar value={progressPct} size="sm" />
                </div>

                {/* Stuck Alert Banner */}
                {isStuck && (
                  <div className="mt-3 flex items-center gap-1.5 rounded-xl bg-orange-100 px-2.5 py-1.5 text-[11px] font-extrabold text-orange-800">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-orange-600" />
                    <span className="truncate">
                      Butuh Pendampingan Guru ({stuckReason})
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
