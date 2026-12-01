import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentTeacher } from "@/actions/auth-actions";
import { getClassReportData } from "@/actions/class-actions";
import ClassReportsClient from "@/components/teacher/ClassReportsClient";

async function ClassReportsContent({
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

  const res = await getClassReportData(id);
  if (!res.success || !res.data) {
    redirect(`/teacher/class/${id}`);
  }

  const payload = res.data as {
    classData: Parameters<typeof ClassReportsClient>[0]["classData"];
    modules: Parameters<typeof ClassReportsClient>[0]["modules"];
  };

  return (
    <ClassReportsClient
      teacher={teacher}
      classData={payload.classData}
      modules={payload.modules}
    />
  );
}

export default function ClassReportsPage({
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
            <p className="text-sm font-bold">Menyiapkan Rekapitulasi Nilai...</p>
          </div>
        </div>
      }
    >
      <ClassReportsContent params={params} />
    </Suspense>
  );
}
