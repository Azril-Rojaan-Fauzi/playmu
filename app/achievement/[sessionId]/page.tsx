import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { createClient } from '@/lib/supabase/server';
import AchievementContent from '@/components/achievement/AchievementContent';

/**
 * Server-side data fetch for a student session's achievement data.
 */
async function getAchievementData(sessionId: string) {
  if (sessionId.startsWith("demo_session_")) {
    const raw = sessionId.replace("demo_session_", "");
    let sName = "Siswa Demo";
    try {
      sName = Buffer.from(raw, "base64url").toString("utf-8") || "Siswa Demo";
    } catch {}

    return {
      session: {
        student_name: sName,
        total_points: 120,
        total_xp: 180,
        current_level: 2,
        last_active_at: new Date().toISOString(),
        accuracy: 100,
      },
      badges: [
        {
          id: "badge-demo-1",
          badge_key: "knowledge_explorer",
          unlocked_at: new Date().toISOString(),
        },
        {
          id: "badge-demo-2",
          badge_key: "playmu_champion",
          unlocked_at: new Date().toISOString(),
        },
      ],
    };
  }

  const supabase = await createClient();

  const [{ data: session }, { data: badges }, { data: note }] = await Promise.all([
    supabase
      .from('student_sessions')
      .select('student_name, total_points, total_xp, current_level, last_active_at')
      .eq('id', sessionId)
      .single(),
    supabase
      .from('student_badges')
      .select('id, badge_key, unlocked_at')
      .eq('student_session_id', sessionId),
    supabase
      .from('student_submissions')
      .select('is_correct')
      .eq('student_session_id', sessionId),
  ]);

  // Calculate accuracy from submissions
  const totalSubs = note?.length ?? 0;
  const correctSubs = note?.filter((s) => s.is_correct).length ?? 0;
  const accuracy = totalSubs > 0 ? Math.round((correctSubs / totalSubs) * 100) : 0;

  return {
    session: session
      ? {
          student_name: session.student_name,
          total_points: session.total_points,
          total_xp: session.total_xp,
          current_level: session.current_level,
          last_active_at: session.last_active_at,
          accuracy,
        }
      : null,
    badges: badges ?? [],
  };
}

/**
 * Server Component page — validates cookie, fetches data, renders client UI.
 */
async function AchievementPageContent({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;
  const cookieStore = await cookies();
  const storedSession = cookieStore.get('playmu_session_id')?.value;

  if (!storedSession || storedSession !== sessionId) {
    redirect('/join');
  }

  const data = await getAchievementData(sessionId);

  return <AchievementContent data={data} />;
}

export default function AchievementPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-playmu-cream text-playmu-navy">
          <div className="text-center space-y-3">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-playmu-sky border-t-playmu-navy" />
            <p className="text-sm font-bold">Memuat pencapaian...</p>
          </div>
        </div>
      }
    >
      <AchievementPageContent params={params} />
    </Suspense>
  );
}
