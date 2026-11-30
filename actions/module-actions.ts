"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { Challenge, LearningModule } from "@/types/database";

export interface ModuleDetailData {
  module: LearningModule;
  challenges: Challenge[];
  session: {
    id: string;
    student_name: string;
    total_points: number;
    total_xp: number;
    current_level: number;
    grade_level: string;
  } | null;
}

export async function getModuleDetail(
  moduleId: string,
  sessionId?: string
): Promise<{ success: boolean; data?: ModuleDetailData; error?: string }> {
  const supabase = await createClient();

  const { data: moduleData, error: moduleError } = await supabase
    .from("learning_modules")
    .select("*")
    .eq("id", moduleId)
    .single();

  if (moduleError || !moduleData) {
    return { success: false, error: "Modul pembelajaran tidak ditemukan." };
  }

  const { data: challengesData } = await supabase
    .from("challenges")
    .select("*")
    .eq("module_id", moduleId)
    .order("created_at", { ascending: true });

  let sessionInfo: ModuleDetailData["session"] = null;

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
      module: moduleData,
      challenges: challengesData ?? [],
      session: sessionInfo,
    },
  };
}

export async function completeModuleReading(
  sessionId: string
): Promise<{ success: boolean; newXp?: number; newLevel?: number; error?: string }> {
  if (!sessionId) {
    return { success: false, error: "Sesi siswa tidak ditemukan." };
  }

  if (sessionId.startsWith("demo_session_")) {
    revalidatePath("/adventure");
    return { success: true, newXp: 10, newLevel: 1 };
  }

  const supabase = await createClient();

  const { data: current, error: fetchError } = await supabase
    .from("student_sessions")
    .select("total_xp, current_level")
    .eq("id", sessionId)
    .single();

  if (fetchError || !current) {
    return { success: false, error: "Sesi siswa tidak ditemukan." };
  }

  const newXp = current.total_xp + 10;
  const newLevel = Math.floor(newXp / 100) + 1;

  const { error: updateError } = await supabase
    .from("student_sessions")
    .update({
      total_xp: newXp,
      current_level: newLevel,
      last_active_at: new Date().toISOString(),
    })
    .eq("id", sessionId);

  if (updateError) {
    return { success: false, error: updateError.message };
  }

  revalidatePath("/adventure");
  return { success: true, newXp, newLevel };
}
