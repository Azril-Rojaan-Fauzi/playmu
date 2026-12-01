-- ==============================================================================
-- MIGRASI 04: SISTEM QUIZ INTERAKTIF GURU (ALA QUIZIZZ)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.teacher_quizzes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    teacher_id UUID NOT NULL REFERENCES public.teachers(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    grade_level TEXT NOT NULL CHECK (grade_level IN ('VII', 'VIII', 'IX')),
    gate TEXT NOT NULL CHECK (gate IN ('al_islam', 'kemuhammadiyahan')),
    game_mode TEXT NOT NULL CHECK (game_mode IN ('siapa_tepat', 'siapa_cepat')),
    motivation_message TEXT NOT NULL DEFAULT 'MasyaAllah, luar biasa semangat belajarmu! Teruslah berprestasi dan jadikan ilmu ini cahaya kebaikan.',
    access_code VARCHAR(10) UNIQUE NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.teacher_quiz_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    quiz_id UUID NOT NULL REFERENCES public.teacher_quizzes(id) ON DELETE CASCADE,
    question TEXT NOT NULL,
    options JSONB NOT NULL,
    points INT NOT NULL DEFAULT 20,
    order_index INT NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.teacher_quiz_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    quiz_id UUID NOT NULL REFERENCES public.teacher_quizzes(id) ON DELETE CASCADE,
    student_name TEXT NOT NULL,
    score INT NOT NULL DEFAULT 0,
    correct_count INT NOT NULL DEFAULT 0,
    total_questions INT NOT NULL DEFAULT 0,
    duration_seconds INT NOT NULL DEFAULT 0,
    answers JSONB,
    completed_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- RLS
ALTER TABLE public.teacher_quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teacher_quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teacher_quiz_attempts ENABLE ROW LEVEL SECURITY;

-- Policies: teacher_quizzes
CREATE POLICY "Guru mengelola quiz miliknya"
    ON public.teacher_quizzes FOR ALL
    USING (auth.uid() = teacher_id)
    WITH CHECK (auth.uid() = teacher_id);

CREATE POLICY "Siswa dapat membaca quiz aktif dengan kode"
    ON public.teacher_quizzes FOR SELECT
    USING (is_active = TRUE);

-- Policies: teacher_quiz_questions
CREATE POLICY "Guru mengelola soal quiz miliknya"
    ON public.teacher_quiz_questions FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.teacher_quizzes q
            WHERE q.id = teacher_quiz_questions.quiz_id
              AND q.teacher_id = auth.uid()
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.teacher_quizzes q
            WHERE q.id = teacher_quiz_questions.quiz_id
              AND q.teacher_id = auth.uid()
        )
    );

CREATE POLICY "Siswa dapat membaca soal dari quiz aktif"
    ON public.teacher_quiz_questions FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.teacher_quizzes q
            WHERE q.id = teacher_quiz_questions.quiz_id
              AND q.is_active = TRUE
        )
    );

-- Policies: teacher_quiz_attempts
CREATE POLICY "Siswa dapat mengirim hasil quiz"
    ON public.teacher_quiz_attempts FOR INSERT
    WITH CHECK (TRUE);

CREATE POLICY "Publik & guru dapat membaca hasil quiz"
    ON public.teacher_quiz_attempts FOR SELECT
    USING (TRUE);

-- Realtime untuk pantauan peserta quiz secara langsung
DO $$
BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.teacher_quiz_attempts;
EXCEPTION WHEN duplicate_object THEN
    NULL;
END $$;
