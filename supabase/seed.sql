-- ==============================================================================
-- PLAYMU: THE ISLAMIC LEARNING ADVENTURE
-- Seed Data Cleanup: Menghapus konten modul & kuis dummy bawaan
-- Sesuai alur terbaru, guru membuat quiz interaktif langsung dari Dashboard Guru.
-- ==============================================================================

DELETE FROM public.challenges;
DELETE FROM public.learning_modules;
