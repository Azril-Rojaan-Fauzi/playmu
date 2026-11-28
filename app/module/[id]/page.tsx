import { Suspense } from "react";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { getModuleDetail } from "@/actions/module-actions";
import { ModuleViewerClient } from "@/components/module/ModuleViewerClient";

async function ModuleContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const cookieStore = await cookies();
  const sessionId = cookieStore.get("playmu_session_id")?.value;

  const res = await getModuleDetail(id, sessionId);
  if (!res.success || !res.data) {
    notFound();
  }

  return <ModuleViewerClient data={res.data} />;
}

export default function ModulePage({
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
            <p className="text-sm font-bold">Memuat Materi Belajar...</p>
          </div>
        </div>
      }
    >
      <ModuleContent params={params} />
    </Suspense>
  );
}
