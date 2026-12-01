import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentTeacher } from "@/actions/auth-actions";
import CmsClient from "@/components/teacher/cms/CmsClient";

async function CmsContent() {
  await connection();
  const teacher = await getCurrentTeacher();
  if (!teacher) {
    redirect("/teacher/login");
  }

  return <CmsClient teacher={teacher} />;
}

export default function TeacherCmsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-playmu-cream text-playmu-navy">
          <div className="text-center space-y-3">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-playmu-sky border-t-playmu-navy" />
            <p className="text-sm font-bold">Memuat CMS Guru...</p>
          </div>
        </div>
      }
    >
      <CmsContent />
    </Suspense>
  );
}
