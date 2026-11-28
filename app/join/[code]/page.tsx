import { Suspense } from "react";
import { JoinClassClient } from "@/components/student/JoinClassClient";

async function JoinCodeResolver({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return <JoinClassClient initialCode={code} />;
}

export default function JoinWithCodePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  return (
    <Suspense fallback={<JoinClassClient />}>
      <JoinCodeResolver params={params} />
    </Suspense>
  );
}
