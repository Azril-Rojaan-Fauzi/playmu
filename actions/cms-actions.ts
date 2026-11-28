"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { GateType, GradeLevel, ChallengeType, GameMode } from "@/types/database";

export interface CmsActionResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

/* ================================================================== */
/*  MODULE CRUD                                                        */
/* ================================================================== */

export async function getModulesByFilter(
  gate: GateType,
  gradeLevel: GradeLevel
): Promise<CmsActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Guru belum login." };

  const { data, error } = await supabase
    .from("learning_modules")
    .select("*, challenges(count)")
    .eq("gate", gate)
    .eq("grade_level", gradeLevel)
    .order("order_index", { ascending: true });

  if (error) return { success: false, error: error.message };
  return { success: true, data };
}

export async function createModule(payload: {
  title: string;
  description: string;
  gate: GateType;
  grade_level: GradeLevel;
  order_index: number;
  content_body: string;
  media_url?: string;
}): Promise<CmsActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Guru belum login." };

  const { data, error } = await supabase
    .from("learning_modules")
    .insert({
      title: payload.title.trim(),
      description: payload.description.trim() || null,
      gate: payload.gate,
      grade_level: payload.grade_level,
      order_index: payload.order_index,
      content_body: payload.content_body,
      media_url: payload.media_url?.trim() || null,
    })
    .select()
    .single();

  if (error) return { success: false, error: error.message };
  revalidatePath("/teacher/cms");
  return { success: true, data };
}

export async function updateModule(
  moduleId: string,
  payload: {
    title: string;
    description: string;
    order_index: number;
    content_body: string;
    media_url?: string;
  }
): Promise<CmsActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Guru belum login." };

  const { error } = await supabase
    .from("learning_modules")
    .update({
      title: payload.title.trim(),
      description: payload.description.trim() || null,
      order_index: payload.order_index,
      content_body: payload.content_body,
      media_url: payload.media_url?.trim() || null,
    })
    .eq("id", moduleId);

  if (error) return { success: false, error: error.message };
  revalidatePath("/teacher/cms");
  return { success: true };
}

export async function deleteModule(moduleId: string): Promise<CmsActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Guru belum login." };

  // Delete related challenges first
  await supabase.from("challenges").delete().eq("module_id", moduleId);

  const { error } = await supabase
    .from("learning_modules")
    .delete()
    .eq("id", moduleId);

  if (error) return { success: false, error: error.message };
  revalidatePath("/teacher/cms");
  return { success: true };
}

/* ================================================================== */
/*  CHALLENGE CRUD                                                     */
/* ================================================================== */

export async function getChallengesByModule(
  moduleId: string
): Promise<CmsActionResult> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("challenges")
    .select("*")
    .eq("module_id", moduleId)
    .order("created_at", { ascending: true });

  if (error) return { success: false, error: error.message };
  return { success: true, data };
}

export async function createChallenge(payload: {
  module_id: string;
  challenge_type: ChallengeType;
  game_mode: GameMode;
  question: string;
  options: { id: string; text: string; is_correct: boolean; explanation?: string }[];
  hint_text?: string;
  appreciation_message?: string;
  points_reward: number;
  xp_reward: number;
}): Promise<CmsActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Guru belum login." };

  const { data, error } = await supabase
    .from("challenges")
    .insert({
      module_id: payload.module_id,
      challenge_type: payload.challenge_type,
      game_mode: payload.game_mode,
      question: payload.question.trim(),
      options: payload.options as any,
      hint_text: payload.hint_text?.trim() || null,
      appreciation_message: payload.appreciation_message?.trim() || null,
      points_reward: payload.points_reward,
      xp_reward: payload.xp_reward,
    })
    .select()
    .single();

  if (error) return { success: false, error: error.message };
  revalidatePath("/teacher/cms");
  return { success: true, data };
}

export async function updateChallenge(
  challengeId: string,
  payload: {
    challenge_type: ChallengeType;
    game_mode: GameMode;
    question: string;
    options: { id: string; text: string; is_correct: boolean; explanation?: string }[];
    hint_text?: string;
    appreciation_message?: string;
    points_reward: number;
    xp_reward: number;
  }
): Promise<CmsActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Guru belum login." };

  const { error } = await supabase
    .from("challenges")
    .update({
      challenge_type: payload.challenge_type,
      game_mode: payload.game_mode,
      question: payload.question.trim(),
      options: payload.options as any,
      hint_text: payload.hint_text?.trim() || null,
      appreciation_message: payload.appreciation_message?.trim() || null,
      points_reward: payload.points_reward,
      xp_reward: payload.xp_reward,
    })
    .eq("id", challengeId);

  if (error) return { success: false, error: error.message };
  revalidatePath("/teacher/cms");
  return { success: true };
}

export async function deleteChallenge(
  challengeId: string
): Promise<CmsActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Guru belum login." };

  const { error } = await supabase
    .from("challenges")
    .delete()
    .eq("id", challengeId);

  if (error) return { success: false, error: error.message };
  revalidatePath("/teacher/cms");
  return { success: true };
}

/* ================================================================== */
/*  CURRICULUM TEMPLATE IMPORT (1-CLICK TEMPLATE)                      */
/* ================================================================== */

export async function importCurriculumTemplate(
  gate: GateType,
  gradeLevel: GradeLevel
): Promise<CmsActionResult<{ importedModules: number; importedChallenges: number }>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Guru belum login." };

  const { CURRICULUM_TEMPLATES } = await import("@/lib/curriculum-data");

  const templates = CURRICULUM_TEMPLATES.filter(
    (t) => t.gate === gate && t.grade_level === gradeLevel
  );

  if (templates.length === 0) {
    return {
      success: false,
      error: `Belum ada template kurikulum bawaan untuk Gerbang ${gate} Kelas ${gradeLevel}.`,
    };
  }

  let importedModules = 0;
  let importedChallenges = 0;

  for (const tpl of templates) {
    // 1. Masukkan modul
    const { data: modData, error: modErr } = await supabase
      .from("learning_modules")
      .insert({
        gate: tpl.gate,
        grade_level: tpl.grade_level,
        title: tpl.title,
        description: tpl.description,
        order_index: tpl.order_index,
        content_body: tpl.content_body,
        media_url: tpl.media_url ?? null,
      })
      .select("id")
      .single();

    if (modErr || !modData) {
      continue;
    }
    importedModules++;

    // 2. Masukkan tantangan untuk modul ini
    if (tpl.challenges && tpl.challenges.length > 0) {
      const challengeRows = tpl.challenges.map((c) => ({
        module_id: modData.id,
        challenge_type: c.challenge_type,
        game_mode: c.game_mode,
        question: c.question,
        options: c.options as any,
        hint_text: c.hint_text ?? null,
        appreciation_message: c.appreciation_message ?? null,
        points_reward: c.points_reward,
        xp_reward: c.xp_reward,
      }));

      const { error: chErr } = await supabase
        .from("challenges")
        .insert(challengeRows);

      if (!chErr) {
        importedChallenges += challengeRows.length;
      }
    }
  }

  revalidatePath("/teacher/cms");
  return {
    success: true,
    data: { importedModules, importedChallenges },
  };
}
