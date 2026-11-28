import { Suspense } from "react";
import { JoinClassClient } from "@/components/student/JoinClassClient";

async function ShortCodeResolver({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return <JoinClassClient initialCode={code} />;
}

export default function ShortCodeJoinPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  return (
    <Suspense fallback={<JoinClassClient />}>
      <ShortCodeResolver params={params} />
    </Suspense>
  );
}
