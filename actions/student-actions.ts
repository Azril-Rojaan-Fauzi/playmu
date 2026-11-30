"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export interface StudentActionResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export async function createOrResumeStudentSession(
  classCode: string,
  studentName: string
): Promise<StudentActionResult> {
  if (!classCode || !studentName || studentName.trim().length === 0) {
    return { success: false, error: "Nama dan kode kelas wajib diisi." };
  }

  const cleanCode = classCode.trim().toUpperCase();
  const cleanName = studentName.trim();
  const supabase = await createClient();

  // 1. Verifikasi kelas
  const { data: classData, error: classError } = await supabase
    .from("classes")
    .select("id, name, grade_level, is_active")
    .eq("access_code", cleanCode)
    .eq("is_active", true)
    .single();

  if (classError || !classData) {
    // Dukungan mode demo instan jika kelas demo belum ada di DB
    if (cleanCode === "DEMO7A" || cleanCode.startsWith("DEMO")) {
      const demoSessionId = `demo_session_${Buffer.from(cleanName).toString("base64url")}`;
      return {
        success: true,
        data: {
          session: {
            id: demoSessionId,
            class_id: "demo-class-vii",
            student_name: cleanName,
            total_points: 0,
            total_xp: 0,
            current_level: 1,
            created_at: new Date().toISOString(),
            last_active_at: new Date().toISOString(),
          },
          classRoom: {
            id: "demo-class-vii",
            name: "Kelas VII-A PAI & Kemuhammadiyahan",
            grade_level: "VII",
            access_code: cleanCode,
            is_active: true,
          },
        },
      };
    }

    return { success: false, error: "Kode kelas tidak valid atau tidak aktif." };
  }

  // 2. Cek apakah sesi dengan nama yang sama di kelas ini sudah ada
  const { data: existingSession } = await supabase
    .from("student_sessions")
    .select("*")
    .eq("class_id", classData.id)
    .ilike("student_name", cleanName)
    .maybeSingle();

  if (existingSession) {
    // Update last_active_at
    await supabase
      .from("student_sessions")
      .update({ last_active_at: new Date().toISOString() })
      .eq("id", existingSession.id);

    return {
      success: true,
      data: {
        session: existingSession,
        classRoom: classData,
      },
    };
  }

  // 3. Buat sesi siswa baru
  const { data: newSession, error: createError } = await supabase
    .from("student_sessions")
    .insert({
      class_id: classData.id,
      student_name: cleanName,
      total_points: 0,
      total_xp: 0,
      current_level: 1,
    })
    .select()
    .single();

  if (createError) {
    return { success: false, error: createError.message };
  }

  return {
    success: true,
    data: {
      session: newSession,
      classRoom: classData,
    },
  };
}

export async function getStudentSession(sessionId: string): Promise<StudentActionResult> {
  if (sessionId.startsWith("demo_session_")) {
    const raw = sessionId.replace("demo_session_", "");
    let name = "Siswa Demo";
    try {
      name = Buffer.from(raw, "base64url").toString("utf-8") || "Siswa Demo";
    } catch {}

    return {
      success: true,
      data: {
        id: sessionId,
        class_id: "demo-class-vii",
        student_name: name,
        total_points: 0,
        total_xp: 0,
        current_level: 1,
        created_at: new Date().toISOString(),
        last_active_at: new Date().toISOString(),
        classes: {
          id: "demo-class-vii",
          name: "Kelas VII-A PAI & Kemuhammadiyahan",
          grade_level: "VII",
          access_code: "DEMO7A",
        },
        student_badges: [],
      },
    };
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("student_sessions")
    .select(`
      *,
      classes (
        id,
        name,
        grade_level,
        access_code
      ),
      student_badges (
        id,
        badge_key,
        unlocked_at
      )
    `)
    .eq("id", sessionId)
    .single();

  if (error || !data) {
    return { success: false, error: "Sesi siswa tidak ditemukan." };
  }

  return { success: true, data };
}

export async function submitChallengeAnswer(
  sessionId: string,
  challengeId: string,
  isCorrect: boolean,
  attemptCount: number,
  earnedPoints: number,
  earnedXp: number
): Promise<StudentActionResult> {
  if (sessionId.startsWith("demo_session_")) {
    revalidatePath("/adventure");
    return { success: true };
  }

  const supabase = await createClient();

  // 1. Simpan submisi ke database
  const { error: subError } = await supabase.from("student_submissions").insert({
    student_session_id: sessionId,
    challenge_id: challengeId,
    is_correct: isCorrect,
    attempt_count: attemptCount,
    earned_points: isCorrect ? earnedPoints : 0,
  });

  if (subError) {
    return { success: false, error: subError.message };
  }

  // 2. Jika benar, perbarui akumulasi poin dan XP sesi siswa
  if (isCorrect) {
    const { data: currentSession } = await supabase
      .from("student_sessions")
      .select("total_points, total_xp, current_level")
      .eq("id", sessionId)
      .single();

    if (currentSession) {
      const newPoints = currentSession.total_points + earnedPoints;
      const newXp = currentSession.total_xp + earnedXp;
      // Setiap 100 XP naik 1 level
      const newLevel = Math.floor(newXp / 100) + 1;

      await supabase
        .from("student_sessions")
        .update({
          total_points: newPoints,
          total_xp: newXp,
          current_level: newLevel,
          last_active_at: new Date().toISOString(),
        })
        .eq("id", sessionId);
    }
  }

  revalidatePath("/adventure");
  return { success: true };
}

export async function unlockStudentBadge(
  sessionId: string,
  badgeKey: string
): Promise<StudentActionResult> {
  if (sessionId.startsWith("demo_session_")) {
    return { success: true };
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("student_badges")
    .insert({
      student_session_id: sessionId,
      badge_key: badgeKey,
    })
    .select()
    .maybeSingle();

  if (error && error.code !== "23505") {
    // Abaikan jika badge sudah pernah dibuka (unique violation)
    return { success: false, error: error.message };
  }

  return { success: true, data };
}
