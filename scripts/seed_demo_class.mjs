import { createClient } from "@supabase/supabase-js";
import fs from "fs";

// Load .env.local
const envContent = fs.readFileSync(".env.local", "utf-8");
envContent.split("\n").forEach((line) => {
  const [k, ...v] = line.split("=");
  if (k && v.length) process.env[k.trim()] = v.join("=").trim();
});

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(url, key);

async function main() {
  const email = "guru.demo@gmail.com";
  const password = "PasswordPlayMU123!";

  console.log("Melakukan sign in sebagai guru demo...");
  const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (signInError) {
    console.error("Sign in gagal:", signInError.message);
    process.exit(1);
  }

  const user = signInData.user;
  console.log("Sign in sukses! ID Guru:", user.id);

  // Buat client terautentikasi dengan token guru
  const authSupabase = createClient(url, key, {
    global: {
      headers: {
        Authorization: `Bearer ${signInData.session.access_token}`,
      },
    },
  });

  // Cek apakah kelas DEMO7A sudah ada
  const { data: existingClass } = await authSupabase
    .from("classes")
    .select("id, access_code")
    .eq("access_code", "DEMO7A")
    .maybeSingle();

  if (existingClass) {
    console.log("Kelas DEMO7A sudah ada dengan ID:", existingClass.id);
  } else {
    const { data: newClass, error: classError } = await authSupabase
      .from("classes")
      .insert({
        teacher_id: user.id,
        name: "Kelas VII-A PAI & Kemuhammadiyahan",
        grade_level: "VII",
        access_code: "DEMO7A",
        is_active: true,
      })
      .select()
      .single();

    if (classError) {
      console.error("Gagal membuat kelas:", classError.message);
      process.exit(1);
    }
    console.log("BERHASIL MEMBUAT KELAS DEMO:", newClass);
  }
}

main();
