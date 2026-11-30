"use server";

import { createClient } from "@/lib/supabase/server";
import type {
  Challenge,
  LearningModule,
  StudentBadge,
} from "@/types/database";

export interface ModuleWithChallenges extends LearningModule {
  challenges: Challenge[];
}

export interface AdventureDashboardData {
  session: {
    id: string;
    student_name: string;
    total_points: number;
    total_xp: number;
    current_level: number;
    class_id: string;
    classes: {
      id: string;
      name: string;
      grade_level: string;
      access_code: string;
    } | null;
    student_badges: StudentBadge[];
  };
  modules: ModuleWithChallenges[];
  completedChallengeIds: string[];
}

export async function getAdventureDashboardData(
  sessionId: string
): Promise<{ success: boolean; data?: AdventureDashboardData; error?: string }> {
  if (!sessionId) {
    return { success: false, error: "Sesi siswa tidak ditemukan." };
  }

  const supabase = await createClient();

  let sessionData: any = null;

  if (sessionId.startsWith("demo_session_")) {
    const raw = sessionId.replace("demo_session_", "");
    let studentName = "Siswa Demo";
    try {
      studentName = Buffer.from(raw, "base64url").toString("utf-8") || "Siswa Demo";
    } catch {}

    sessionData = {
      id: sessionId,
      student_name: studentName,
      total_points: 0,
      total_xp: 0,
      current_level: 1,
      class_id: "demo-class-vii",
      classes: {
        id: "demo-class-vii",
        name: "Kelas VII-A PAI & Kemuhammadiyahan",
        grade_level: "VII",
        access_code: "DEMO7A",
      },
      student_badges: [],
    };
  } else {
    // 1. Ambil data sesi siswa beserta kelas dan lencana
    const { data: sData, error: sessionError } = await supabase
      .from("student_sessions")
      .select(
        `
        id,
        student_name,
        total_points,
        total_xp,
        current_level,
        class_id,
        classes (
          id,
          name,
          grade_level,
          access_code
        ),
        student_badges (
          id,
          student_session_id,
          badge_key,
          unlocked_at
        )
      `
      )
      .eq("id", sessionId)
      .single();

    if (sessionError || !sData) {
      return { success: false, error: "Sesi siswa tidak valid atau sudah berakhir." };
    }
    sessionData = sData;
  }

  // 2. Ambil seluruh modul pembelajaran terurut
  const { data: modulesData, error: modulesError } = await supabase
    .from("learning_modules")
    .select("*")
    .order("order_index", { ascending: true });

  if (modulesError) {
    return { success: false, error: modulesError.message };
  }

  // 3. Ambil seluruh tantangan
  const { data: challengesData, error: challengesError } = await supabase
    .from("challenges")
    .select("*")
    .order("created_at", { ascending: true });

  if (challengesError) {
    return { success: false, error: challengesError.message };
  }

  // 4. Ambil riwayat jawaban benar milik siswa
  const { data: submissionsData } = await supabase
    .from("student_submissions")
    .select("challenge_id")
    .eq("student_session_id", sessionId)
    .eq("is_correct", true);

  const completedSet = new Set(
    (submissionsData ?? []).map((s) => s.challenge_id)
  );

  // Gabungkan tantangan ke dalam masing-masing modul
  const challengesByModule = new Map<string, Challenge[]>();
  for (const ch of challengesData ?? []) {
    const list = challengesByModule.get(ch.module_id) ?? [];
    list.push(ch);
    challengesByModule.set(ch.module_id, list);
  }

  const modules: ModuleWithChallenges[] = (modulesData ?? []).map((mod) => ({
    ...mod,
    challenges: challengesByModule.get(mod.id) ?? [],
  }));

  return {
    success: true,
    data: {
      session: {
        ...sessionData,
        classes: Array.isArray(sessionData.classes)
          ? (sessionData.classes[0] ?? null)
          : sessionData.classes,
        student_badges: sessionData.student_badges ?? [],
      },
      modules,
      completedChallengeIds: Array.from(completedSet),
    },
  };
}
