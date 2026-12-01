import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentTeacher } from "@/actions/auth-actions";
import { getClassDetail } from "@/actions/class-actions";
import ClassDetailClient from "@/components/teacher/ClassDetailClient";

async function ClassDetailContent({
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

  const res = await getClassDetail(id);
  if (!res.success || !res.data) {
    redirect("/teacher/dashboard");
  }

  return (
    <ClassDetailClient
      teacher={teacher}
      classData={res.data as any}
    />
  );
}

export default function ClassDetailPage({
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
            <p className="text-sm font-bold">Memuat Detail Kelas...</p>
          </div>
        </div>
      }
    >
      <ClassDetailContent params={params} />
    </Suspense>
  );
}
