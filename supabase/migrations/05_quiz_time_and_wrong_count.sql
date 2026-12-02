-- ==============================================================================
-- MIGRASI 05: PENGATURAN WAKTU QUIZ (COT / PER-SOAL) & JUMLAH SALAH
-- ==============================================================================

-- Untuk mode siapa_tepat: total batas waktu COT quiz dalam detik (null = tanpa batas)
-- Untuk mode siapa_cepat: batas waktu per soal dalam detik (default 15 detik)
ALTER TABLE public.teacher_quizzes
ADD COLUMN IF NOT EXISTS time_limit_seconds INT;

-- Menyimpan jumlah percobaan salah siswa (untuk peringkat mode siapa_tepat)
ALTER TABLE public.teacher_quiz_attempts
ADD COLUMN IF NOT EXISTS wrong_count INT NOT NULL DEFAULT 0;
