import { Suspense } from "react";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { getChallengeArenaData } from "@/actions/challenge-actions";
import { SpeedQuizRunner } from "@/components/game/SpeedQuizRunner";
import { AccuracyQuizRunner } from "@/components/game/AccuracyQuizRunner";
import { MysteryChestModal } from "@/components/game/MysteryChestModal";
import { CaseCardModal } from "@/components/game/CaseCardModal";
import { ArabesquePattern } from "@/components/decorations/ArabesquePattern";
import type { GateType } from "@/types/database";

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
  const gate = module.gate as GateType;

  const renderChallengeRunner = () => {
    if (activeChallenge.challenge_type === "mystery_chest") {
      return (
        <MysteryChestModal
          challenge={activeChallenge}
          sessionId={sessionId}
          moduleTitle={module.title}
          gate={gate}
        />
      );
    }

    if (activeChallenge.challenge_type === "case_card") {
      return (
        <CaseCardModal
          challenge={activeChallenge}
          sessionId={sessionId}
          moduleTitle={module.title}
          gate={gate}
        />
      );
    }

    if (activeChallenge.game_mode === "siapa_tepat") {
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
        <AccuracyQuizRunner
          challenges={runnerList}
          sessionId={sessionId}
          moduleTitle={module.title}
          moduleContent={module.content_body}
        />
      );
    }

    const speedChallenges = siblingChallenges.filter(
      (c) => c.challenge_type === "quiz" && c.game_mode === "siapa_cepat"
    );
    const runnerList =
      speedChallenges.length > 0
        ? [
            activeChallenge,
            ...speedChallenges.filter((c) => c.id !== activeChallenge.id),
          ]
        : [activeChallenge];

    return (
      <SpeedQuizRunner
        challenges={runnerList}
        sessionId={sessionId}
        moduleTitle={module.title}
      />
    );
  };

  return (
    <div className="relative min-h-screen bg-playmu-cream px-4 py-8 text-playmu-navy">
      <ArabesquePattern className="fixed inset-0 h-full w-full text-playmu-navy opacity-15" />
      <div className="relative z-10">{renderChallengeRunner()}</div>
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
