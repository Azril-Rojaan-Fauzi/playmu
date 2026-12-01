-- Izinkan guru membuat/menyinkronkan baris profilnya sendiri di tabel teachers
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'public'
          AND tablename = 'teachers'
          AND policyname = 'Guru dapat membuat profilnya sendiri'
    ) THEN
        CREATE POLICY "Guru dapat membuat profilnya sendiri"
            ON public.teachers FOR INSERT
            WITH CHECK (auth.uid() = id);
    END IF;
END $$;

-- Sinkronkan akun auth.users yang sudah terlanjur dibuat sebelum trigger aktif
INSERT INTO public.teachers (id, email, full_name, school_name)
SELECT
    id,
    email,
    COALESCE(raw_user_meta_data->>'full_name', raw_user_meta_data->>'name', 'Guru PlayMU'),
    raw_user_meta_data->>'school_name'
FROM auth.users
ON CONFLICT (id) DO NOTHING;
