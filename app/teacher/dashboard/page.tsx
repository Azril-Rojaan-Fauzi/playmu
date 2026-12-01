import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentTeacher } from "@/actions/auth-actions";
import { getTeacherClasses } from "@/actions/class-actions";
import { getTeacherDashboardStats } from "@/actions/dashboard-actions";
import TeacherDashboardClient from "@/components/teacher/TeacherDashboardClient";

async function DashboardContent() {
  await connection();
  const teacher = await getCurrentTeacher();
  if (!teacher) {
    redirect("/teacher/login");
  }

  const [classesRes, statsRes] = await Promise.all([
    getTeacherClasses(),
    getTeacherDashboardStats(),
  ]);

  const classes = classesRes.success ? (classesRes.data as any[]) : [];
  const stats = statsRes.success
    ? (statsRes.data as {
        totalClasses: number;
        totalStudents: number;
        avgCompletionRate: number;
      })
    : { totalClasses: 0, totalStudents: 0, avgCompletionRate: 0 };

  return (
    <TeacherDashboardClient
      teacher={teacher}
      classes={classes}
      stats={stats}
    />
  );
}

export default function TeacherDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-playmu-cream text-playmu-navy">
          <div className="text-center space-y-3">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-playmu-sky border-t-playmu-navy" />
            <p className="text-sm font-bold">Memuat Dashboard Guru...</p>
          </div>
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
