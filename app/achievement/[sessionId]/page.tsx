import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import { Suspense } from 'react';
import BadgeGallery from '@/components/badges/BadgeGallery';
import TeacherNoteCard from '@/components/badges/TeacherNoteCard';
import ConfettiOverlay from '@/components/ConfettiOverlay';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Server action: fetch achievement data for a session.
 */
export async function getAchievementData(sessionId: string) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL as string;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string;
  const supabase = createClient(supabaseUrl, supabaseAnonKey);

  const [{ data: session }, { data: badges }, { data: note }] = await Promise.all([
    supabase
      .from('student_sessions')
      .select('total_points, xp_gained, level, completed_at, accuracy')
      .eq('id', sessionId)
      .single(),
    supabase
      .from('student_badges')
      .select('badge_name, badge_icon, description')
      .eq('session_id', sessionId),
    supabase
      .from('teacher_notes')
      .select('content')
      .eq('session_id', sessionId)
      .single(),
  ]);

  return { session, badges, note };
}

/**
 * Client component rendering the achievement UI.
 */
function AchievementContent({ data }: { data: { session: any; badges: any[]; note?: { content: string } } }) {
  const router = useRouter();
  const [confettiDims, setConfettiDims] = useState<{ width: number; height: number }>({ width: 0, height: 0 });

  // Trigger confetti once on mount
  useEffect(() => {
    setConfettiDims({ width: window.innerWidth, height: window.innerHeight });
  }, []);

  const { session, badges, note } = data;

  return (
    <div className="relative min-h-screen bg-playmu-cream p-6 text-playmu-navy">
      <ConfettiOverlay width={confettiDims.width} height={confettiDims.height} />
      <h1 className="text-3xl font-bold text-center mb-6">Selamat! 🎉</h1>

      <section className="mb-8">
        <h2 className="text-xl font-semibold mb-2">Ringkasan Hasil Belajar</h2>
        <ul className="list-disc list-inside space-y-1">
          <li>Total Poin: {session.total_points}</li>
          <li>XP yang Diperoleh: {session.xp_gained}</li>
          <li>Level Sekarang: {session.level}</li>
          <li>Waktu Penyelesaian: {new Date(session.completed_at).toLocaleString()}</li>
          <li>Akurasi Jawaban: {session.accuracy}%</li>
        </ul>
      </section>

      {badges && badges.length > 0 && (
        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-2">Lencana yang Dibuka</h2>
          <BadgeGallery badges={badges} />
        </section>
      )}

      {note?.content && (
        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-2">Catatan dari Guru</h2>
          <TeacherNoteCard content={note.content} />
        </section>
      )}

      <div className="flex space-x-4 justify-center mt-6">
        <button
          className="px-4 py-2 bg-playmu-sky text-white rounded hover:bg-playmu-sky-dark"
          onClick={() => router.push('/adventure')}
        >
          Kembali ke Peta Petualangan
        </button>
        <button
          className="px-4 py-2 bg-playmu-gold text-white rounded hover:bg-playmu-gold-dark"
          onClick={() => router.push('/')}
        >
          Selesaikan Sesi
        </button>
      </div>
    </div>
  );
}

/**
 * Page component – validates session cookie, fetches data server‑side, and renders UI.
 */
export default async function AchievementPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;
  const cookieStore = await cookies();
  const storedSession = cookieStore.get('playmu_session_id')?.value;

  // Guard: user must access their own session
  if (!storedSession || storedSession !== sessionId) {
    redirect('/join');
  }

  const data = await getAchievementData(sessionId);

  return (
    <Suspense fallback={<p className="text-center">Memuat pencapaian...</p>}>
      <AchievementContent data={data} />
    </Suspense>
  );
}
