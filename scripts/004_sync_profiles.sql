-- À exécuter si un compte Auth existe sans ligne dans public.profiles
-- (ex. inscription avant l'exécution de supabase_database.sql)

INSERT INTO public.profiles (id, email, first_name, last_name, role)
SELECT
  u.id,
  u.email,
  NULLIF(TRIM(u.raw_user_meta_data ->> 'first_name'), ''),
  NULLIF(TRIM(u.raw_user_meta_data ->> 'last_name'), ''),
  COALESCE(
    NULLIF(TRIM(u.raw_user_meta_data ->> 'role'), '')::public.user_role,
    'manager'::public.user_role
  )
FROM auth.users u
WHERE NOT EXISTS (
  SELECT 1 FROM public.profiles p WHERE p.id = u.id
);
