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

  if (!data.session) {
    return {
      success: false,
      error:
        "Akun berhasil dibuat, namun butuh konfirmasi email terlebih dahulu. Cek inbox email Anda atau matikan 'Confirm email' di Supabase Dashboard.",
    };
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
    .maybeSingle();

  if (teacher) return teacher;

  // Fallback jika user sudah terautentikasi namun baris di tabel teachers belum ada
  const meta = user.user_metadata as { full_name?: string; school_name?: string } | undefined;
  const { data: created } = await supabase
    .from("teachers")
    .upsert({
      id: user.id,
      email: user.email ?? "",
      full_name: meta?.full_name || "Guru PlayMU",
      school_name: meta?.school_name || null,
    })
    .select("*")
    .maybeSingle();

  return (
    created ?? {
      id: user.id,
      email: user.email ?? "",
      full_name: meta?.full_name || "Guru PlayMU",
      school_name: meta?.school_name || null,
      created_at: user.created_at ?? "",
    }
  );
}
