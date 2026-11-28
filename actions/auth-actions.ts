"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export interface AuthResponse {
  success: boolean;
  error?: string;
  user?: {
    id: string;
    email: string;
  };
}

export async function signInTeacher(
  prevState: unknown,
  formData: FormData
): Promise<AuthResponse> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { success: false, error: "Email dan password wajib diisi." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/teacher", "layout");
  return {
    success: true,
    user: {
      id: data.user.id,
      email: data.user.email ?? email,
    },
  };
}

export async function signUpTeacher(
  prevState: unknown,
  formData: FormData
): Promise<AuthResponse> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const fullName = formData.get("fullName") as string;
  const schoolName = formData.get("schoolName") as string;

  if (!email || !password || !fullName) {
    return { success: false, error: "Mohon lengkapi seluruh data wajib." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        school_name: schoolName,
      },
    },
  });

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/teacher", "layout");
  return {
    success: true,
    user: data.user
      ? {
          id: data.user.id,
          email: data.user.email ?? email,
        }
      : undefined,
  };
}

export async function signOutTeacher(): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/", "layout");
  return { success: true };
}

export async function getCurrentTeacher() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: teacher } = await supabase
    .from("teachers")
    .select("*")
    .eq("id", user.id)
    .single();

  return teacher;
}
