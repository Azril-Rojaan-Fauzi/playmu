import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentTeacher } from "@/actions/auth-actions";
import { getTeacherQuizDetail } from "@/actions/quiz-actions";
import QuizDetailClient from "@/components/teacher/QuizDetailClient";

async function QuizDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const teacher = await getCurrentTeacher();
  if (!teacher) {
    redirect("/teacher/login");
  }

  const res = await getTeacherQuizDetail(id);
  if (!res.success || !res.data) {
    redirect("/teacher/dashboard");
  }

  return (
    <QuizDetailClient
      teacher={teacher}
      quiz={res.data.quiz}
      questions={res.data.questions}
      initialAttempts={res.data.attempts}
    />
  );
}

export default function TeacherQuizDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-playmu-cream text-playmu-navy">
          <div className="text-center space-y-3">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-playmu-sky border-t-playmu-navy" />
            <p className="text-sm font-bold">Memuat Detail Quiz...</p>
          </div>
        </div>
      }
    >
      <QuizDetailContent params={params} />
    </Suspense>
  );
}
