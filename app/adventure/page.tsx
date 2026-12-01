import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAdventureDashboardData } from "@/actions/adventure-actions";
import { AdventureMap } from "@/components/adventure/AdventureMap";

async function AdventureContent() {
  await connection();
  const cookieStore = await cookies();
  const sessionId = cookieStore.get("playmu_session_id")?.value;
  const initialGate = cookieStore.get("playmu_initial_gate")?.value;

  if (!sessionId) {
    redirect("/join");
  }

  const res = await getAdventureDashboardData(sessionId, initialGate);
  if (!res.success || !res.data) {
    redirect("/join");
  }

  return <AdventureMap data={res.data} />;
}

function AdventureLoadingFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-playmu-cream text-playmu-navy">
      <div className="text-center space-y-3">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-playmu-sky border-t-playmu-navy" />
        <p className="text-sm font-bold">Membuka Peta Petualangan...</p>
      </div>
    </div>
  );
}

export default function AdventurePage() {
  return (
    <Suspense fallback={<AdventureLoadingFallback />}>
      <AdventureContent />
    </Suspense>
  );
}
