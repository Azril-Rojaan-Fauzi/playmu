"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { GradeLevel } from "@/types/database";

export interface DashboardStats {
  totalClasses: number;
  totalStudents: number;
  avgCompletionRate: number;
}

export interface DashboardActionResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * Fetch summary statistics for the teacher dashboard header.
 */
export async function getTeacherDashboardStats(): Promise<
  DashboardActionResult<DashboardStats>
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Guru belum login." };
  }

  // Total active classes
  const { data: classes, error: classErr } = await supabase
    .from("classes")
    .select("id, is_active")
    .eq("teacher_id", user.id);

  if (classErr) {
    return { success: false, error: classErr.message };
  }

  const activeClasses = classes?.filter((c) => c.is_active) ?? [];
  const classIds = classes?.map((c) => c.id) ?? [];

  // Total students across all classes
  let totalStudents = 0;
  let totalSubmissions = 0;
  let totalChallenges = 0;

  if (classIds.length > 0) {
    const { count: studentCount } = await supabase
      .from("student_sessions")
      .select("id", { count: "exact", head: true })
      .in("class_id", classIds);

    totalStudents = studentCount ?? 0;

    // Average completion rate: submissions / (students × challenges in their class modules)
    // Simplified: just count total submissions as a signal
    const { count: subCount } = await supabase
      .from("student_submissions")
      .select("id", { count: "exact", head: true })
      .in(
        "student_session_id",
        (
          await supabase
            .from("student_sessions")
            .select("id")
            .in("class_id", classIds)
        ).data?.map((s) => s.id) ?? []
      );

    totalSubmissions = subCount ?? 0;
  }

  // Simple average: if no data yet, show 0%
  const avgCompletionRate =
    totalStudents > 0 ? Math.round((totalSubmissions / (totalStudents * 5)) * 100) : 0;

  return {
    success: true,
    data: {
      totalClasses: activeClasses.length,
      totalStudents,
      avgCompletionRate: Math.min(avgCompletionRate, 100),
    },
  };
}

/**
 * Toggle class active/inactive status.
 */
export async function toggleClassStatus(
  classId: string,
  isActive: boolean
): Promise<DashboardActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Akses ditolak." };
  }

  const { error } = await supabase
    .from("classes")
    .update({ is_active: isActive })
    .eq("id", classId)
    .eq("teacher_id", user.id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/teacher/dashboard");
  return { success: true };
}
