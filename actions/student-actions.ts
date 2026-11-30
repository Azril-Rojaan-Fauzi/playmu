"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import {
  decodeLocalSessionId,
  encodeLocalSessionId,
  isLocalSessionId,
} from "@/lib/session-utils";
import type { GateType, GradeLevel } from "@/types/database";
import type { LocalSubmissionRecord } from "@/lib/local-progress";

export interface StudentActionResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export async function createLocalStudentSession(
  studentName: string,
  gradeLevel: GradeLevel,
  initialGate: GateType
): Promise<StudentActionResult> {
  const cleanName = studentName.trim();
  if (!cleanName) {
    return { success: false, error: "Tuliskan nama lengkapmu terlebih dahulu." };
  }

  const validGrade: GradeLevel = ["VII", "VIII", "IX"].includes(gradeLevel)
    ? gradeLevel
    : "VII";
  const validGate: GateType =
    initialGate === "kemuhammadiyahan" ? "kemuhammadiyahan" : "al_islam";

  const localSessionId = encodeLocalSessionId({
    studentName: cleanName,
    gradeLevel: validGrade,
    initialGate: validGate,
  });

  return {
    success: true,
    data: {
      session: {
        id: localSessionId,
        class_id: null,
        student_name: cleanName,
        total_points: 0,
        total_xp: 0,
        current_level: 1,
        created_at: new Date().toISOString(),
        last_active_at: new Date().toISOString(),
      },
      gradeLevel: validGrade,
      initialGate: validGate,
    },
  };
}

export async function linkClassToStudentSession(
  sessionId: string,
  accessCode: string,
  localSubmissions: LocalSubmissionRecord[] = []
): Promise<StudentActionResult> {
  const cleanCode = accessCode.trim().toUpperCase();
  if (cleanCode.length < 4) {
    return { success: false, error: "Masukkan 6 digit kode kelas dari gurumu." };
  }

  const supabase = await createClient();

  // 1. Verifikasi kelas di database
  const { data: classData, error: classError } = await supabase
    .from("classes")
    .select("id, name, grade_level, access_code, is_active")
    .eq("access_code", cleanCode)
    .eq("is_active", true)
    .single();

  if (classError || !classData) {
    return {
      success: false,
      error: "Kode kelas tidak ditemukan atau kelas sedang tidak aktif.",
    };
  }

  // 2. Jika sesi saat ini masih sesi mandiri (local), buat atau lanjutkan sesi DB di kelas tersebut
  if (isLocalSessionId(sessionId)) {
    const decoded = decodeLocalSessionId(sessionId);
    const cleanName = decoded.studentName;

    const { data: existingSession } = await supabase
      .from("student_sessions")
      .select("*")
      .eq("class_id", classData.id)
      .ilike("student_name", cleanName)
      .maybeSingle();

    if (existingSession) {
      await supabase
        .from("student_sessions")
        .update({ last_active_at: new Date().toISOString() })
        .eq("id", existingSession.id);

      revalidatePath("/adventure");
      return {
        success: true,
        data: {
          session: existingSession,
          classRoom: classData,
        },
      };
    }

    const correctSubs = localSubmissions.filter((s) => s.is_correct);
    const initialPoints = correctSubs.reduce((sum, s) => sum + (s.earned_points || 0), 0);
    const initialXp = correctSubs.reduce((sum, s) => sum + (s.earned_xp || 0), 0);
    const initialLevel = Math.floor(initialXp / 100) + 1;

    const { data: newSession, error: createError } = await supabase
      .from("student_sessions")
      .insert({
        class_id: classData.id,
        student_name: cleanName,
        total_points: initialPoints,
        total_xp: initialXp,
        current_level: initialLevel,
      })
      .select()
      .single();

    if (createError || !newSession) {
      return {
        success: false,
        error: createError?.message ?? "Gagal menautkan sesi ke kelas.",
      };
    }

    // Migrasi progres kuis mandiri ke database jika ada
    if (localSubmissions.length > 0) {
      await supabase.from("student_submissions").insert(
        localSubmissions.map((sub) => ({
          student_session_id: newSession.id,
          challenge_id: sub.challenge_id,
          is_correct: sub.is_correct,
          attempt_count: sub.attempt_count || 1,
          earned_points: sub.is_correct ? sub.earned_points : 0,
        }))
      );
    }

    revalidatePath("/adventure");
    return {
      success: true,
      data: {
        session: newSession,
        classRoom: classData,
      },
    };
  }

  // 3. Jika sudah merupakan sesi DB (UUID), perbarui class_id ke kelas baru
  const { data: updatedSession, error: updateError } = await supabase
    .from("student_sessions")
    .update({
      class_id: classData.id,
      last_active_at: new Date().toISOString(),
    })
    .eq("id", sessionId)
    .select()
    .single();

  if (updateError || !updatedSession) {
    return {
      success: false,
      error: updateError?.message ?? "Gagal memperbarui tautan kelas.",
    };
  }

  revalidatePath("/adventure");
  return {
    success: true,
    data: {
      session: updatedSession,
      classRoom: classData,
    },
  };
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

  const { data: classData, error: classError } = await supabase
    .from("classes")
    .select("id, name, grade_level, is_active")
    .eq("access_code", cleanCode)
    .eq("is_active", true)
    .single();

  if (classError || !classData) {
    return { success: false, error: "Kode kelas tidak valid atau tidak aktif." };
  }

  const { data: existingSession } = await supabase
    .from("student_sessions")
    .select("*")
    .eq("class_id", classData.id)
    .ilike("student_name", cleanName)
    .maybeSingle();

  if (existingSession) {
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
  if (isLocalSessionId(sessionId)) {
    const decoded = decodeLocalSessionId(sessionId);
    return {
      success: true,
      data: {
        id: sessionId,
        class_id: null,
        student_name: decoded.studentName,
        total_points: 0,
        total_xp: 0,
        current_level: 1,
        created_at: new Date().toISOString(),
        last_active_at: new Date().toISOString(),
        classes: null,
        student_badges: [],
        preferred_grade: decoded.gradeLevel,
        preferred_gate: decoded.initialGate,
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
  if (isLocalSessionId(sessionId)) {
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
  if (isLocalSessionId(sessionId)) {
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
