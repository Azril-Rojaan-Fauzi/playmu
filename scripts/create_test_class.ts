import { createClient } from "@supabase/supabase-js";

// Load environment variables from .env.local (make sure to have NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY)
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL as string;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error("Supabase URL or ANON KEY not set in environment variables.");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function createTestClass() {
  const { data, error } = await supabase.from("classes").insert([
    {
      // Adjust column names according to your Supabase schema
      access_code: "DEMO7A",
      grade: "VII",
      is_active: true,
      // any other required fields, e.g., teacher_id, created_at
    },
  ]);

  if (error) {
    console.error("Error inserting test class:", error.message);
    process.exit(1);
  }
  console.log("Test class created successfully:", data);
}

createTestClass();
