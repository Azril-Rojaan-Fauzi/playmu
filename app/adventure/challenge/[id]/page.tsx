import { Suspense } from "react";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { getChallengeArenaData } from "@/actions/challenge-actions";
import { SpeedQuizRunner } from "@/components/game/SpeedQuizRunner";
import { AccuracyQuizRunner } from "@/components/game/AccuracyQuizRunner";
import { ArabesquePattern } from "@/components/decorations/ArabesquePattern";

async function ChallengeArenaContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const cookieStore = await cookies();
  const sessionId = cookieStore.get("playmu_session_id")?.value;

  if (!sessionId) {
    redirect("/join");
  }

  const res = await getChallengeArenaData(id, sessionId);
  if (!res.success || !res.data) {
    notFound();
  }

  const { activeChallenge, module, siblingChallenges } = res.data;

  const isAccuracyMode =
    activeChallenge.challenge_type === "quiz" &&
    activeChallenge.game_mode === "siapa_tepat";

  if (isAccuracyMode) {
    const accuracyChallenges = siblingChallenges.filter(
      (c) => c.challenge_type === "quiz" && c.game_mode === "siapa_tepat"
    );
    const runnerList =
      accuracyChallenges.length > 0
        ? [
            activeChallenge,
            ...accuracyChallenges.filter((c) => c.id !== activeChallenge.id),
          ]
        : [activeChallenge];

    return (
      <div className="relative min-h-screen bg-playmu-cream px-4 py-8 text-playmu-navy">
        <ArabesquePattern className="fixed inset-0 h-full w-full text-playmu-navy opacity-15" />
        <div className="relative z-10">
          <AccuracyQuizRunner
            challenges={runnerList}
            sessionId={sessionId}
            moduleTitle={module.title}
            moduleContent={module.content_body}
          />
        </div>
      </div>
    );
  }

  // Default Step 10: Siapa Cepat
  const speedChallenges = siblingChallenges.filter(
    (c) => c.challenge_type === "quiz" && c.game_mode === "siapa_cepat"
  );
  const runnerList =
    activeChallenge.challenge_type === "quiz" &&
    activeChallenge.game_mode === "siapa_cepat" &&
    speedChallenges.length > 0
      ? [
          activeChallenge,
          ...speedChallenges.filter((c) => c.id !== activeChallenge.id),
        ]
      : [activeChallenge];

  return (
    <div className="relative min-h-screen bg-playmu-cream px-4 py-8 text-playmu-navy">
      <ArabesquePattern className="fixed inset-0 h-full w-full text-playmu-navy opacity-15" />
      <div className="relative z-10">
        <SpeedQuizRunner
          challenges={runnerList}
          sessionId={sessionId}
          moduleTitle={module.title}
        />
      </div>
    </div>
  );
}

export default function ChallengeArenaPage({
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
            <p className="text-sm font-bold">Menyiapkan Arena Tantangan...</p>
          </div>
        </div>
      }
    >
      <ChallengeArenaContent params={params} />
    </Suspense>
  );
}
