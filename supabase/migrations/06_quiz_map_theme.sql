-- ==============================================================================
-- MIGRASI 06: TEMA PETA BOARD-GAME QUIZ (HUTAN, LAUT, GURUN)
-- ==============================================================================

ALTER TABLE public.teacher_quizzes
ADD COLUMN IF NOT EXISTS map_theme TEXT NOT NULL DEFAULT 'hutan'
CHECK (map_theme IN ('hutan', 'laut', 'gurun'));
