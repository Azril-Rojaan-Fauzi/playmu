"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type {
  CreateTeacherQuizInput,
  QuizAttemptAnswer,
  TeacherQuiz,
  TeacherQuizAttempt,
  TeacherQuizQuestion,
  TeacherQuizWithStats,
} from "@/types/quiz";

export interface QuizActionResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

function generateQuizCode(length = 6): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < length; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export async function getTeacherQuizzes(): Promise<
  QuizActionResult<{
    quizzes: TeacherQuizWithStats[];
    stats: {
      totalQuizzes: number;
      totalParticipants: number;
      highestScore: number;
    };
  }>
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Guru belum login." };
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = supabase as any;
  const { data: quizzesData, error } = await db
    .from("teacher_quizzes")
    .select(
      `
      *,
      teacher_quiz_questions ( id ),
      teacher_quiz_attempts ( id, score )
    `
    )
    .eq("teacher_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return { success: false, error: error.message };
  }

  const rawQuizzes = (quizzesData ?? []) as (TeacherQuiz & {
    teacher_quiz_questions?: { id: string }[];
    teacher_quiz_attempts?: { id: string; score: number }[];
  })[];

  let totalParticipants = 0;
  let highestScore = 0;

  const quizzes: TeacherQuizWithStats[] = rawQuizzes.map((q) => {
    const attempts = q.teacher_quiz_attempts ?? [];
    const top =
      attempts.length > 0
        ? Math.max(...attempts.map((a) => a.score || 0))
        : null;

    totalParticipants += attempts.length;
    if (top !== null && top > highestScore) {
      highestScore = top;
    }

    return {
      id: q.id,
      teacher_id: q.teacher_id,
      title: q.title,
      description: q.description,
      grade_level: q.grade_level,
      gate: q.gate,
      game_mode: q.game_mode,
      motivation_message: q.motivation_message,
      access_code: q.access_code,
      is_active: q.is_active,
      created_at: q.created_at,
      question_count: q.teacher_quiz_questions?.length ?? 0,
      attempt_count: attempts.length,
      top_score: top,
    };
  });

  return {
    success: true,
    data: {
      quizzes,
      stats: {
        totalQuizzes: quizzes.filter((q) => q.is_active).length,
        totalParticipants,
        highestScore,
      },
    },
  };
}

export async function createTeacherQuiz(
  input: CreateTeacherQuizInput
): Promise<QuizActionResult<TeacherQuiz>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Akses ditolak. Silakan login sebagai guru." };
  }

  if (!input.title?.trim()) {
    return { success: false, error: "Judul quiz wajib diisi." };
  }
  if (!input.questions || input.questions.length === 0) {
    return { success: false, error: "Tambahkan minimal 1 soal untuk quiz." };
  }

  // Pastikan profil guru ada di public.teachers
  const { data: existingTeacher } = await supabase
    .from("teachers")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  if (!existingTeacher) {
    const meta = user.user_metadata as
      | { full_name?: string; school_name?: string }
      | undefined;
    await supabase.from("teachers").upsert({
      id: user.id,
      email: user.email ?? "",
      full_name: meta?.full_name || "Guru PlayMU",
      school_name: meta?.school_name || null,
    });
  }

  const totalPoints = input.questions.reduce(
    (sum, q) => sum + (Number(q.points) || 0),
    0
  );
  if (totalPoints > 100) {
    return {
      success: false,
      error: `Total poin seluruh soal tidak boleh melebihi 100 (saat ini: ${totalPoints}).`,
    };
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = supabase as any;

  // Buat kode unik 6 digit
  let accessCode = generateQuizCode();
  for (let i = 0; i < 5; i++) {
    const { data: dup } = await db
      .from("teacher_quizzes")
      .select("id")
      .eq("access_code", accessCode)
      .maybeSingle();
    if (!dup) break;
    accessCode = generateQuizCode();
  }

  const quizPayload = {
    teacher_id: user.id,
    title: input.title.trim(),
    description: input.description?.trim() || null,
    grade_level: input.grade_level,
    gate: input.gate,
    game_mode: input.game_mode,
    time_limit_seconds: input.time_limit_seconds ?? null,
    map_theme: input.map_theme ?? "hutan",
    motivation_message:
      input.motivation_message?.trim() ||
      "MasyaAllah, luar biasa semangat belajarmu! Teruslah berprestasi.",
    access_code: accessCode,
    is_active: true,
  };

  let { data: quiz, error: quizError } = await db
    .from("teacher_quizzes")
    .insert(quizPayload)
    .select()
    .single();

  if (
    quizError &&
    (quizError.message?.includes("time_limit_seconds") ||
      quizError.message?.includes("map_theme"))
  ) {
    const fallbackPayload: Record<string, unknown> = { ...quizPayload };
    if (quizError.message?.includes("time_limit_seconds")) {
      delete fallbackPayload.time_limit_seconds;
    }
    if (quizError.message?.includes("map_theme")) {
      delete fallbackPayload.map_theme;
    }
    const retry = await db
      .from("teacher_quizzes")
      .insert(fallbackPayload)
      .select()
      .single();
    quiz = retry.data;
    quizError = retry.error;
  }

  if (quizError || !quiz) {
    return {
      success: false,
      error: quizError?.message ?? "Gagal menyimpan quiz baru.",
    };
  }

  const questionRows = input.questions.map((q, idx) => ({
    quiz_id: quiz.id,
    question: q.question.trim(),
    options: q.options,
    points: q.points ?? 20,
    order_index: idx + 1,
  }));

  const { error: qError } = await db
    .from("teacher_quiz_questions")
    .insert(questionRows);

  if (qError) {
    return { success: false, error: qError.message };
  }

  revalidatePath("/teacher/dashboard");
  return { success: true, data: quiz as TeacherQuiz };
}

export async function toggleTeacherQuizStatus(
  quizId: string,
  isActive: boolean
): Promise<QuizActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Akses ditolak." };
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = supabase as any;
  const { error } = await db
    .from("teacher_quizzes")
    .update({ is_active: isActive })
    .eq("id", quizId)
    .eq("teacher_id", user.id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/teacher/dashboard");
  revalidatePath(`/teacher/quiz/${quizId}`);
  return { success: true };
}

export async function deleteTeacherQuiz(quizId: string): Promise<QuizActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Akses ditolak." };
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = supabase as any;
  const { error } = await db
    .from("teacher_quizzes")
    .delete()
    .eq("id", quizId)
    .eq("teacher_id", user.id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/teacher/dashboard");
  return { success: true };
}

export async function getTeacherQuizDetail(quizId: string): Promise<
  QuizActionResult<{
    quiz: TeacherQuiz;
    questions: TeacherQuizQuestion[];
    attempts: TeacherQuizAttempt[];
  }>
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Guru belum login." };
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = supabase as any;

  const { data: quiz, error: quizErr } = await db
    .from("teacher_quizzes")
    .select("*")
    .eq("id", quizId)
    .eq("teacher_id", user.id)
    .single();

  if (quizErr || !quiz) {
    return { success: false, error: "Quiz tidak ditemukan." };
  }

  const [{ data: questions }, { data: attempts }] = await Promise.all([
    db
      .from("teacher_quiz_questions")
      .select("*")
      .eq("quiz_id", quizId)
      .order("order_index", { ascending: true }),
    db
      .from("teacher_quiz_attempts")
      .select("*")
      .eq("quiz_id", quizId)
      .order("score", { ascending: false })
      .order("duration_seconds", { ascending: true }),
  ]);

  return {
    success: true,
    data: {
      quiz: quiz as TeacherQuiz,
      questions: (questions ?? []) as TeacherQuizQuestion[],
      attempts: (attempts ?? []) as TeacherQuizAttempt[],
    },
  };
}

export async function getStudentQuizByCode(accessCode: string): Promise<
  QuizActionResult<{
    quiz: TeacherQuiz;
    questions: TeacherQuizQuestion[];
  }>
> {
  const cleanCode = accessCode.trim().toUpperCase();
  if (cleanCode.length < 4) {
    return { success: false, error: "Masukkan 6 digit kode quiz dari gurumu." };
  }

  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = supabase as any;

  const { data: quiz, error } = await db
    .from("teacher_quizzes")
    .select("*")
    .eq("access_code", cleanCode)
    .eq("is_active", true)
    .single();

  if (error || !quiz) {
    return {
      success: false,
      error: "Kode quiz tidak ditemukan atau quiz sudah ditutup oleh guru.",
    };
  }

  const { data: questions } = await db
    .from("teacher_quiz_questions")
    .select("*")
    .eq("quiz_id", quiz.id)
    .order("order_index", { ascending: true });

  return {
    success: true,
    data: {
      quiz: quiz as TeacherQuiz,
      questions: (questions ?? []) as TeacherQuizQuestion[],
    },
  };
}

export async function getStudentQuizById(
  quizId: string,
  studentName?: string
): Promise<
  QuizActionResult<{
    quiz: TeacherQuiz;
    questions: TeacherQuizQuestion[];
    existingAttempt: TeacherQuizAttempt | null;
  }>
> {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = supabase as any;

  const { data: quiz, error } = await db
    .from("teacher_quizzes")
    .select("*")
    .eq("id", quizId)
    .single();

  if (error || !quiz) {
    return {
      success: false,
      error: "Quiz tidak ditemukan.",
    };
  }

  let existingAttempt: TeacherQuizAttempt | null = null;
  const cleanName = studentName?.trim();
  if (cleanName) {
    const { data: attemptRows } = await db
      .from("teacher_quiz_attempts")
      .select("*")
      .eq("quiz_id", quizId)
      .ilike("student_name", cleanName)
      .order("completed_at", { ascending: false })
      .limit(1);

    if (Array.isArray(attemptRows) && attemptRows.length > 0) {
      existingAttempt = attemptRows[0] as TeacherQuizAttempt;
    }
  }

  if (!quiz.is_active && !existingAttempt) {
    return {
      success: false,
      error: "Quiz sudah tidak aktif.",
    };
  }

  const { data: questions } = await db
    .from("teacher_quiz_questions")
    .select("*")
    .eq("quiz_id", quiz.id)
    .order("order_index", { ascending: true });

  return {
    success: true,
    data: {
      quiz: quiz as TeacherQuiz,
      questions: (questions ?? []) as TeacherQuizQuestion[],
      existingAttempt,
    },
  };
}

export async function submitTeacherQuizAttempt(input: {
  quizId: string;
  studentName: string;
  score: number;
  correctCount: number;
  wrongCount?: number;
  totalQuestions: number;
  durationSeconds: number;
  answers: QuizAttemptAnswer[];
}): Promise<QuizActionResult<TeacherQuizAttempt>> {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = supabase as any;
  const cleanName = input.studentName.trim() || "Siswa PlayMU";

  // Cegah pengerjaan ulang: jika siswa sudah pernah menyelesaikan quiz ini, kembalikan attempt yang ada
  const { data: existingRows } = await db
    .from("teacher_quiz_attempts")
    .select("*")
    .eq("quiz_id", input.quizId)
    .ilike("student_name", cleanName)
    .order("completed_at", { ascending: false })
    .limit(1);

  if (Array.isArray(existingRows) && existingRows.length > 0) {
    return { success: true, data: existingRows[0] as TeacherQuizAttempt };
  }

  const clampedScore = Math.min(100, Math.max(0, Math.round(input.score)));
  const attemptPayload = {
    quiz_id: input.quizId,
    student_name: cleanName,
    score: clampedScore,
    correct_count: input.correctCount,
    wrong_count: Math.max(0, Math.round(input.wrongCount ?? 0)),
    total_questions: input.totalQuestions,
    duration_seconds: Math.max(1, Math.round(input.durationSeconds)),
    answers: input.answers,
  };

  let { data, error } = await db
    .from("teacher_quiz_attempts")
    .insert(attemptPayload)
    .select()
    .single();

  if (error && error.message?.includes("wrong_count")) {
    const { wrong_count: _omit, ...fallbackAttempt } = attemptPayload;
    void _omit;
    const retry = await db
      .from("teacher_quiz_attempts")
      .insert(fallbackAttempt)
      .select()
      .single();
    data = retry.data;
    error = retry.error;
  }

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath(`/teacher/quiz/${input.quizId}`);
  revalidatePath("/teacher/dashboard");
  revalidatePath("/adventure");
  return { success: true, data: data as TeacherQuizAttempt };
}
