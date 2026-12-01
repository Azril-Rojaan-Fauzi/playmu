"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { GradeLevel } from "@/types/database";

export interface ClassActionResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

function generateRandomAccessCode(length = 6): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // Tanpa karakter ambigu (I, O, 0, 1)
  let code = "";
  for (let i = 0; i < length; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export async function verifyClassAccessCode(accessCode: string): Promise<ClassActionResult> {
  if (!accessCode || accessCode.trim().length === 0) {
    return { success: false, error: "Kode akses kelas wajib diisi." };
  }

  const cleanCode = accessCode.trim().toUpperCase();
  const supabase = await createClient();

  const { data: classData, error } = await supabase
    .from("classes")
    .select("id, name, grade_level, is_active, access_code")
    .eq("access_code", cleanCode)
    .eq("is_active", true)
    .single();

  if (error || !classData) {
    return {
      success: false,
      error: "Kode kelas tidak ditemukan atau sudah tidak aktif.",
    };
  }

  return {
    success: true,
    data: classData,
  };
}

export async function createNewClass(
  name: string,
  gradeLevel: GradeLevel
): Promise<ClassActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Akses ditolak. Silakan login sebagai guru." };
  }

  if (!name || name.trim().length === 0) {
    return { success: false, error: "Nama kelas wajib diisi." };
  }

  // Pastikan baris profil guru tersedia di public.teachers sebelum membuat kelas
  const { data: existingTeacher } = await supabase
    .from("teachers")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  if (!existingTeacher) {
    const meta = user.user_metadata as
      | { full_name?: string; school_name?: string }
      | undefined;
    const { error: teacherUpsertError } = await supabase
      .from("teachers")
      .upsert({
        id: user.id,
        email: user.email ?? "",
        full_name: meta?.full_name || "Guru PlayMU",
        school_name: meta?.school_name || null,
      });

    if (teacherUpsertError) {
      return {
        success: false,
        error:
          "Profil guru belum terdaftar di database (tabel teachers). Jalankan migrasi SQL 03_teachers_insert_policy.sql di Supabase SQL Editor.",
      };
    }
  }

  // Coba buat dengan kode unik acak
  let accessCode = generateRandomAccessCode();
  let attempts = 0;

  while (attempts < 5) {
    const { data: existing } = await supabase
      .from("classes")
      .select("id")
      .eq("access_code", accessCode)
      .maybeSingle();

    if (!existing) break;
    accessCode = generateRandomAccessCode();
    attempts++;
  }

  const { data, error } = await supabase
    .from("classes")
    .insert({
      teacher_id: user.id,
      name: name.trim(),
      grade_level: gradeLevel,
      access_code: accessCode,
      is_active: true,
    })
    .select()
    .single();

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/teacher/dashboard");
  return { success: true, data };
}

export async function getTeacherClasses(): Promise<ClassActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Guru belum login." };
  }

  const { data, error } = await supabase
    .from("classes")
    .select(`
      *,
      student_sessions (count)
    `)
    .eq("teacher_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, data };
}

export async function getClassDetail(classId: string): Promise<ClassActionResult> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("classes")
    .select(`
      *,
      student_sessions (
        id,
        student_name,
        total_points,
        total_xp,
        current_level,
        last_active_at,
        created_at,
        student_submissions (
          id,
          challenge_id,
          is_correct,
          attempt_count,
          earned_points,
          completed_at
        )
      )
    `)
    .eq("id", classId)
    .single();

  if (error || !data) {
    return { success: false, error: error?.message ?? "Kelas tidak ditemukan." };
  }

  // Hitung total tantangan pada jenjang kelas ini untuk kalkulasi progres & selesai misi
  const { data: modulesData } = await supabase
    .from("learning_modules")
    .select("id, challenges(id)")
    .eq("grade_level", data.grade_level);

  const totalChallenges = (modulesData ?? []).reduce(
    (sum, mod) => sum + (Array.isArray(mod.challenges) ? mod.challenges.length : 0),
    0
  );

  return {
    success: true,
    data: {
      ...data,
      totalChallenges,
    },
  };
}

export async function getClassReportData(classId: string): Promise<ClassActionResult> {
  const supabase = await createClient();

  const { data: classData, error } = await supabase
    .from("classes")
    .select(`
      *,
      student_sessions (
        id,
        student_name,
        total_points,
        total_xp,
        current_level,
        last_active_at,
        created_at,
        student_submissions (
          id,
          challenge_id,
          is_correct,
          attempt_count,
          earned_points,
          completed_at
        )
      )
    `)
    .eq("id", classId)
    .single();

  if (error || !classData) {
    return { success: false, error: error?.message ?? "Kelas tidak ditemukan." };
  }

  const { data: modulesData } = await supabase
    .from("learning_modules")
    .select(`
      id,
      title,
      gate,
      grade_level,
      challenges (
        id,
        question,
        challenge_type,
        points_reward
      )
    `)
    .eq("grade_level", classData.grade_level)
    .order("order_index", { ascending: true });

  return {
    success: true,
    data: {
      classData,
      modules: modulesData ?? [],
    },
  };
}
