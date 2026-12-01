import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentTeacher } from "@/actions/auth-actions";
import { getTeacherQuizzes } from "@/actions/quiz-actions";
import TeacherDashboardClient from "@/components/teacher/TeacherDashboardClient";

async function DashboardContent() {
  await connection();
  const teacher = await getCurrentTeacher();
  if (!teacher) {
    redirect("/teacher/login");
  }

  const res = await getTeacherQuizzes();
  const quizzes = res.success && res.data ? res.data.quizzes : [];
  const stats =
    res.success && res.data
      ? res.data.stats
      : { totalQuizzes: 0, totalParticipants: 0, highestScore: 0 };

  return (
    <TeacherDashboardClient
      teacher={teacher}
      quizzes={quizzes}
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
            <p className="text-sm font-bold">Memuat Dashboard Quiz Guru...</p>
          </div>
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
