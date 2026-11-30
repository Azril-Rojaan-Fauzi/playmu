"use server";

import { createClient } from "@/lib/supabase/server";
import type { Challenge, LearningModule } from "@/types/database";

export interface ChallengeArenaData {
  activeChallenge: Challenge;
  module: LearningModule;
  siblingChallenges: Challenge[];
  session: {
    id: string;
    student_name: string;
    total_points: number;
    total_xp: number;
    current_level: number;
    grade_level: string;
  } | null;
}

export async function getChallengeArenaData(
  challengeId: string,
  sessionId?: string
): Promise<{ success: boolean; data?: ChallengeArenaData; error?: string }> {
  const supabase = await createClient();

  // 1. Ambil tantangan yang dipilih
  const { data: activeChallenge, error: chError } = await supabase
    .from("challenges")
    .select("*")
    .eq("id", challengeId)
    .single();

  if (chError || !activeChallenge) {
    return { success: false, error: "Tantangan tidak ditemukan." };
  }

  // 2. Ambil modul induknya
  const { data: moduleData, error: modError } = await supabase
    .from("learning_modules")
    .select("*")
    .eq("id", activeChallenge.module_id)
    .single();

  if (modError || !moduleData) {
    return { success: false, error: "Modul pembelajaran tidak ditemukan." };
  }

  // 3. Ambil seluruh tantangan di modul ini agar bisa berurutan dalam satu sesi
  const { data: siblings } = await supabase
    .from("challenges")
    .select("*")
    .eq("module_id", activeChallenge.module_id)
    .order("created_at", { ascending: true });

  let sessionInfo: ChallengeArenaData["session"] = null;
  if (sessionId) {
    if (sessionId.startsWith("demo_session_")) {
      const raw = sessionId.replace("demo_session_", "");
      let sName = "Siswa Demo";
      try {
        sName = Buffer.from(raw, "base64url").toString("utf-8") || "Siswa Demo";
      } catch {}

      sessionInfo = {
        id: sessionId,
        student_name: sName,
        total_points: 0,
        total_xp: 0,
        current_level: 1,
        grade_level: moduleData.grade_level,
      };
    } else {
      const { data: sData } = await supabase
        .from("student_sessions")
        .select(
          `
          id,
          student_name,
          total_points,
          total_xp,
          current_level,
          classes ( grade_level )
        `
        )
        .eq("id", sessionId)
        .single();

      if (sData) {
        const cls = Array.isArray(sData.classes)
          ? sData.classes[0]
          : sData.classes;
        sessionInfo = {
          id: sData.id,
          student_name: sData.student_name,
          total_points: sData.total_points,
          total_xp: sData.total_xp,
          current_level: sData.current_level,
          grade_level: cls?.grade_level ?? moduleData.grade_level,
        };
      }
    }
  }

  return {
    success: true,
    data: {
      activeChallenge,
      module: moduleData,
      siblingChallenges: siblings ?? [activeChallenge],
      session: sessionInfo,
    },
  };
}
