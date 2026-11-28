-- ==============================================================================
-- PLAYMU: THE ISLAMIC LEARNING ADVENTURE
-- Migration 01: Initial Schema, RLS, Indexes, and Auth Trigger
-- ==============================================================================

-- 0. Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==============================================================================
-- 1. TABEL TEACHERS (Profil Guru yang terhubung ke Supabase Auth)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.teachers (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL DEFAULT 'Guru PAI/ISMUBA',
    school_name TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- ==============================================================================
-- 2. TABEL CLASSES (Kelas yang dikelola oleh Guru)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.classes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    teacher_id UUID NOT NULL REFERENCES public.teachers(id) ON DELETE CASCADE,
    name TEXT NOT NULL, -- Contoh: "Kelas VII A SMP Muhammadiyah 1"
    grade_level TEXT NOT NULL CHECK (grade_level IN ('VII', 'VIII', 'IX')),
    access_code VARCHAR(10) UNIQUE NOT NULL, -- Kode unik 6-10 karakter alfanumerik
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- ==============================================================================
-- 3. TABEL STUDENT_SESSIONS (Sesi Akses Siswa Berbasis Nama + Kode Kelas)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.student_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    student_name TEXT NOT NULL,
    total_points INT NOT NULL DEFAULT 0,
    total_xp INT NOT NULL DEFAULT 0,
    current_level INT NOT NULL DEFAULT 1,
    last_active_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- ==============================================================================
-- 4. TABEL LEARNING_MODULES (Modul Pembelajaran: Gerbang Al-Islam & Kemuhammadiyahan)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.learning_modules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    gate TEXT NOT NULL CHECK (gate IN ('al_islam', 'kemuhammadiyahan')),
    grade_level TEXT NOT NULL CHECK (grade_level IN ('VII', 'VIII', 'IX')),
    title TEXT NOT NULL,
    description TEXT,
    order_index INT NOT NULL DEFAULT 1,
    content_body TEXT NOT NULL, -- Format Markdown untuk teks penjelasan, ayat & hadis
    media_url TEXT, -- URL gambar ilustrasi, audio, atau video embed
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- ==============================================================================
-- 5. TABEL CHALLENGES (Bank Soal, Mystery Chest, dan Case Card)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.challenges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    module_id UUID NOT NULL REFERENCES public.learning_modules(id) ON DELETE CASCADE,
    challenge_type TEXT NOT NULL CHECK (challenge_type IN ('quiz', 'mystery_chest', 'case_card')),
    game_mode TEXT NOT NULL CHECK (game_mode IN ('siapa_cepat', 'siapa_tepat')),
    question TEXT NOT NULL,
    options JSONB NOT NULL, -- Array: [{"id": "a", "text": "...", "is_correct": true, "explanation": "..."}]
    hint_text TEXT, -- Petunjuk hikmah jika siswa salah di mode siapa_tepat
    points_reward INT NOT NULL DEFAULT 10,
    xp_reward INT NOT NULL DEFAULT 20,
    appreciation_message TEXT, -- Pesan motivasi kustom guru
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- ==============================================================================
-- 6. TABEL STUDENT_SUBMISSIONS (Riwayat Jawaban & Percobaan Siswa)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.student_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_session_id UUID NOT NULL REFERENCES public.student_sessions(id) ON DELETE CASCADE,
    challenge_id UUID NOT NULL REFERENCES public.challenges(id) ON DELETE CASCADE,
    is_correct BOOLEAN NOT NULL,
    attempt_count INT NOT NULL DEFAULT 1, -- Jumlah percobaan (krusial untuk mode siapa_tepat & stuck alert)
    earned_points INT NOT NULL DEFAULT 0,
    completed_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- ==============================================================================
-- 7. TABEL STUDENT_BADGES (Koleksi Lencana Pencapaian Siswa)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.student_badges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_session_id UUID NOT NULL REFERENCES public.student_sessions(id) ON DELETE CASCADE,
    badge_key TEXT NOT NULL CHECK (badge_key IN (
        'knowledge_explorer',
        'critical_thinker',
        'islamic_character',
        'history_adventurer',
        'playmu_champion'
    )),
    unlocked_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    CONSTRAINT uq_student_badge UNIQUE (student_session_id, badge_key)
);

-- ==============================================================================
-- INDEX PERFORMA (Optimasi Query Kuis & Monitoring Realtime)
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_classes_access_code ON public.classes (access_code);
CREATE INDEX IF NOT EXISTS idx_classes_teacher_id ON public.classes (teacher_id);
CREATE INDEX IF NOT EXISTS idx_student_sessions_class_id ON public.student_sessions (class_id);
CREATE INDEX IF NOT EXISTS idx_learning_modules_gate_grade ON public.learning_modules (gate, grade_level, order_index);
CREATE INDEX IF NOT EXISTS idx_challenges_module_id ON public.challenges (module_id);
CREATE INDEX IF NOT EXISTS idx_student_submissions_session_id ON public.student_submissions (student_session_id);
CREATE INDEX IF NOT EXISTS idx_student_submissions_challenge_id ON public.student_submissions (challenge_id);
CREATE INDEX IF NOT EXISTS idx_student_badges_session_id ON public.student_badges (student_session_id);

-- ==============================================================================
-- KEAMANAN: ROW LEVEL SECURITY (RLS)
-- ==============================================================================

-- Aktifkan RLS di semua tabel
ALTER TABLE public.teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_badges ENABLE ROW LEVEL SECURITY;

-- 1. Policies untuk Teachers
CREATE POLICY "Guru dapat melihat profilnya sendiri"
    ON public.teachers FOR SELECT
    USING (auth.uid() = id);

CREATE POLICY "Guru dapat mengupdate profilnya sendiri"
    ON public.teachers FOR UPDATE
    USING (auth.uid() = id);

-- 2. Policies untuk Classes
CREATE POLICY "Guru dapat mengelola kelas miliknya"
    ON public.classes FOR ALL
    USING (auth.uid() = teacher_id);

CREATE POLICY "Siswa dapat memvalidasi kode kelas aktif secara publik"
    ON public.classes FOR SELECT
    USING (is_active = TRUE);

-- 3. Policies untuk Learning Modules & Challenges
CREATE POLICY "Materi dapat dibaca oleh publik/siswa"
    ON public.learning_modules FOR SELECT
    USING (TRUE);

CREATE POLICY "Guru terautentikasi dapat mengelola materi"
    ON public.learning_modules FOR ALL
    USING (auth.role() = 'authenticated');

CREATE POLICY "Soal tantangan dapat dibaca oleh siswa"
    ON public.challenges FOR SELECT
    USING (TRUE);

CREATE POLICY "Guru terautentikasi dapat mengelola soal"
    ON public.challenges FOR ALL
    USING (auth.role() = 'authenticated');

-- 4. Policies untuk Student Sessions
CREATE POLICY "Sesi siswa dapat dibuat secara publik"
    ON public.student_sessions FOR INSERT
    WITH CHECK (TRUE);

CREATE POLICY "Sesi siswa dapat dibaca secara publik"
    ON public.student_sessions FOR SELECT
    USING (TRUE);

CREATE POLICY "Sesi siswa dapat diperbarui saat mendapat poin/xp"
    ON public.student_sessions FOR UPDATE
    USING (TRUE);

-- 5. Policies untuk Student Submissions & Badges
CREATE POLICY "Submisi jawaban siswa dapat dibuat dan dibaca"
    ON public.student_submissions FOR ALL
    USING (TRUE);

CREATE POLICY "Lencana siswa dapat dibuat dan dibaca"
    ON public.student_badges FOR ALL
    USING (TRUE);

-- ==============================================================================
-- TRIGGER OTOMATIS: AUTO-SYNC AUTH USERS KE TABEL TEACHERS
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.handle_new_teacher()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.teachers (id, email, full_name)
    VALUES (
        new.id,
        new.email,
        COALESCE(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', 'Guru PAI/ISMUBA')
    )
    ON CONFLICT (id) DO UPDATE
    SET email = EXCLUDED.email,
        full_name = EXCLUDED.full_name;
    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger dijalankan setiap kali ada guru yang mendaftar via Supabase Auth
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_teacher();
