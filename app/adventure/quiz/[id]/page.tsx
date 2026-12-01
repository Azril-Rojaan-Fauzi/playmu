import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getStudentQuizById } from "@/actions/quiz-actions";
import { getStudentSession } from "@/actions/student-actions";
import { decodeLocalSessionId, isLocalSessionId } from "@/lib/session-utils";
import TeacherQuizRunner from "@/components/game/TeacherQuizRunner";

async function TeacherQuizContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const cookieStore = await cookies();
  const sessionId = cookieStore.get("playmu_session_id")?.value;

  let studentName = "Siswa PlayMU";
  if (sessionId) {
    if (isLocalSessionId(sessionId)) {
      studentName = decodeLocalSessionId(sessionId).studentName;
    } else {
      const sRes = await getStudentSession(sessionId);
      const sData = sRes.data as { student_name?: string } | undefined;
      if (sData?.student_name) {
        studentName = sData.student_name;
      }
    }
  }

  const res = await getStudentQuizById(id, studentName);
  if (!res.success || !res.data) {
    redirect("/adventure");
  }

  return (
    <TeacherQuizRunner
      quiz={res.data.quiz}
      questions={res.data.questions}
      studentName={studentName}
      existingAttempt={res.data.existingAttempt}
    />
  );
}

export default function StudentTeacherQuizPage({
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
            <p className="text-sm font-bold">Memuat Quiz Guru...</p>
          </div>
        </div>
      }
    >
      <TeacherQuizContent params={params} />
    </Suspense>
  );
}
