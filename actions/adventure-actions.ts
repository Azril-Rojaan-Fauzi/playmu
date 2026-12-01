"use server";

import { createClient } from "@/lib/supabase/server";
import { decodeLocalSessionId, isLocalSessionId } from "@/lib/session-utils";
import type {
  Challenge,
  GateType,
  GradeLevel,
  LearningModule,
  StudentBadge,
} from "@/types/database";

export interface ModuleWithChallenges extends LearningModule {
  challenges: Challenge[];
}

export interface SubmissionSummary {
  challenge_id: string;
  is_correct: boolean;
  attempt_count: number;
  earned_points: number;
  completed_at: string;
}

export interface StudentQuizHistoryItem {
  id: string;
  quiz_id: string;
  student_name: string;
  score: number;
  correct_count: number;
  total_questions: number;
  duration_seconds: number;
  completed_at: string;
  quiz: {
    id: string;
    title: string;
    grade_level: GradeLevel;
    gate: GateType;
    game_mode: string;
    motivation_message: string;
    access_code: string;
  } | null;
}

export interface AdventureDashboardData {
  session: {
    id: string;
    student_name: string;
    total_points: number;
    total_xp: number;
    current_level: number;
    class_id: string | null;
    classes: {
      id: string;
      name: string;
      grade_level: string;
      access_code: string;
    } | null;
    student_badges: StudentBadge[];
  };
  preferredGrade: GradeLevel;
  preferredGate: GateType;
  isLocalMode: boolean;
  modules: ModuleWithChallenges[];
  completedChallengeIds: string[];
  submissions: SubmissionSummary[];
  teacherQuizAttempts: StudentQuizHistoryItem[];
}

export async function getAdventureDashboardData(
  sessionId: string,
  cookieGate?: string
): Promise<{ success: boolean; data?: AdventureDashboardData; error?: string }> {
  if (!sessionId) {
    return { success: false, error: "Sesi siswa tidak ditemukan." };
  }

  const supabase = await createClient();
  const localMode = isLocalSessionId(sessionId);

  let sessionData: AdventureDashboardData["session"];
  let preferredGrade: GradeLevel = "VII";
  let preferredGate: GateType =
    cookieGate === "kemuhammadiyahan" ? "kemuhammadiyahan" : "al_islam";

  if (localMode) {
    const decoded = decodeLocalSessionId(sessionId);
    preferredGrade = decoded.gradeLevel;
    preferredGate =
      cookieGate === "kemuhammadiyahan" || cookieGate === "al_islam"
        ? cookieGate
        : decoded.initialGate;

    sessionData = {
      id: sessionId,
      student_name: decoded.studentName,
      total_points: 0,
      total_xp: 0,
      current_level: 1,
      class_id: null,
      classes: null,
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

    const cls = Array.isArray(sData.classes)
      ? (sData.classes[0] ?? null)
      : sData.classes;

    if (cls?.grade_level && ["VII", "VIII", "IX"].includes(cls.grade_level)) {
      preferredGrade = cls.grade_level as GradeLevel;
    }

    sessionData = {
      id: sData.id,
      student_name: sData.student_name,
      total_points: sData.total_points,
      total_xp: sData.total_xp,
      current_level: sData.current_level,
      class_id: sData.class_id,
      classes: cls,
      student_badges: (sData.student_badges ?? []) as StudentBadge[],
    };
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

  // 4. Ambil riwayat jawaban milik siswa (jika bukan sesi lokal)
  let submissions: SubmissionSummary[] = [];
  if (!localMode) {
    const { data: submissionsData } = await supabase
      .from("student_submissions")
      .select("challenge_id, is_correct, attempt_count, earned_points, completed_at")
      .eq("student_session_id", sessionId)
      .order("completed_at", { ascending: false });

    submissions = (submissionsData ?? []) as SubmissionSummary[];
  }

  const completedSet = new Set(
    submissions.filter((s) => s.is_correct).map((s) => s.challenge_id)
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

  // 5. Ambil riwayat quiz guru yang sudah diikuti oleh siswa ini (dari teacher_quiz_attempts)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = supabase as any;
  const { data: quizAttemptsRaw } = await db
    .from("teacher_quiz_attempts")
    .select(
      `
      id,
      quiz_id,
      student_name,
      score,
      correct_count,
      total_questions,
      duration_seconds,
      completed_at,
      teacher_quizzes (
        id,
        title,
        grade_level,
        gate,
        game_mode,
        motivation_message,
        access_code
      )
    `
    )
    .ilike("student_name", sessionData.student_name.trim())
    .order("completed_at", { ascending: false });

  const teacherQuizAttempts: StudentQuizHistoryItem[] = (
    (quizAttemptsRaw ?? []) as Array<{
      id: string;
      quiz_id: string;
      student_name: string;
      score: number;
      correct_count: number;
      total_questions: number;
      duration_seconds: number;
      completed_at: string;
      teacher_quizzes: StudentQuizHistoryItem["quiz"] | StudentQuizHistoryItem["quiz"][];
    }>
  ).map((row) => ({
    id: row.id,
    quiz_id: row.quiz_id,
    student_name: row.student_name,
    score: row.score,
    correct_count: row.correct_count,
    total_questions: row.total_questions,
    duration_seconds: row.duration_seconds,
    completed_at: row.completed_at,
    quiz: Array.isArray(row.teacher_quizzes)
      ? (row.teacher_quizzes[0] ?? null)
      : (row.teacher_quizzes ?? null),
  }));

  return {
    success: true,
    data: {
      session: sessionData,
      preferredGrade,
      preferredGate,
      isLocalMode: localMode,
      modules,
      completedChallengeIds: Array.from(completedSet),
      submissions,
      teacherQuizAttempts,
    },
  };
}
