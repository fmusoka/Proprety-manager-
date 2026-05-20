-- =============================================================================
-- KBS Building — Script base de données Supabase
-- =============================================================================
--
-- Ce script crée toute la base pour l'application de gestion des loyers.
--
-- ÉTAPES :
--   1. Allez sur https://supabase.com → votre projet → SQL Editor
--   2. Collez ce fichier entier → Run
--   3. (Optionnel) Exécutez ensuite : scripts/002_seed_data.sql (données démo)
--   4. Dans Authentication → URL Configuration, ajoutez :
--        http://localhost:3000/auth/callback
--   5. Créez un fichier .env.local à la racine du projet :
--        NEXT_PUBLIC_SUPABASE_URL=https://VOTRE_PROJET.supabase.co
--        NEXT_PUBLIC_SUPABASE_ANON_KEY=votre_clé_anon
--
-- =============================================================================

-- -----------------------------------------------------------------------------
-- A. NETTOYAGE (uniquement si vous réinstallez sur un ancien schéma)
-- Décommentez les lignes ci-dessous si besoin, puis ré-exécutez tout le script.
-- -----------------------------------------------------------------------------
/*
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP TRIGGER IF EXISTS update_profiles_updated_at ON public.profiles;
DROP TRIGGER IF EXISTS update_tenants_updated_at ON public.tenants;
DROP TRIGGER IF EXISTS update_payments_updated_at ON public.payments;

DROP TABLE IF EXISTS public.payments CASCADE;
DROP TABLE IF EXISTS public.tenants CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;

DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;
DROP FUNCTION IF EXISTS public.update_updated_at() CASCADE;
DROP FUNCTION IF EXISTS public.is_staff() CASCADE;

DROP TYPE IF EXISTS public.payment_status CASCADE;
DROP TYPE IF EXISTS public.tenant_status CASCADE;
DROP TYPE IF EXISTS public.user_role CASCADE;
*/

-- -----------------------------------------------------------------------------
-- B. EXTENSIONS
-- -----------------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- -----------------------------------------------------------------------------
-- C. TYPES ENUM
-- -----------------------------------------------------------------------------
DO $$ BEGIN
  CREATE TYPE public.user_role AS ENUM ('admin', 'manager', 'tenant');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.tenant_status AS ENUM ('active', 'inactive');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.payment_status AS ENUM ('paid', 'partial', 'pending', 'overdue');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- -----------------------------------------------------------------------------
-- D. TABLES
-- -----------------------------------------------------------------------------

-- Profils liés à auth.users (gestionnaires de l'application)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  first_name TEXT,
  last_name TEXT,
  phone TEXT,
  role public.user_role NOT NULL DEFAULT 'manager',
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Locataires + informations de loyer
CREATE TABLE IF NOT EXISTS public.tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  unit_address TEXT,
  monthly_rent DECIMAL(10, 2) NOT NULL DEFAULT 0 CHECK (monthly_rent >= 0),
  charges DECIMAL(10, 2) NOT NULL DEFAULT 0 CHECK (charges >= 0),
  payment_day INTEGER NOT NULL DEFAULT 5 CHECK (payment_day >= 1 AND payment_day <= 28),
  lease_start_date DATE,
  lease_end_date DATE,
  status public.tenant_status NOT NULL DEFAULT 'active',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT tenants_email_unique UNIQUE (email)
);

-- Paiements de loyer (liés au locataire uniquement)
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE RESTRICT,
  amount_expected DECIMAL(10, 2) NOT NULL CHECK (amount_expected >= 0),
  amount_paid DECIMAL(10, 2) NOT NULL DEFAULT 0 CHECK (amount_paid >= 0),
  due_date DATE NOT NULL,
  paid_date DATE,
  payment_method TEXT,
  status public.payment_status NOT NULL DEFAULT 'pending',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT payments_paid_not_exceed_expected CHECK (amount_paid <= amount_expected * 2)
);

-- -----------------------------------------------------------------------------
-- E. INDEX
-- -----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_tenants_status ON public.tenants(status);
CREATE INDEX IF NOT EXISTS idx_tenants_email ON public.tenants(email);
CREATE INDEX IF NOT EXISTS idx_payments_tenant_id ON public.payments(tenant_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON public.payments(status);
CREATE INDEX IF NOT EXISTS idx_payments_due_date ON public.payments(due_date);

-- -----------------------------------------------------------------------------
-- F. FONCTIONS UTILITAIRES
-- -----------------------------------------------------------------------------

-- Vérifie si l'utilisateur connecté est admin ou manager (évite la récursion RLS)
CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role IN ('admin', 'manager')
  );
$$;

-- Met à jour updated_at automatiquement
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Crée le profil à l'inscription Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role public.user_role;
BEGIN
  BEGIN
    v_role := COALESCE(
      (NEW.raw_user_meta_data ->> 'role')::public.user_role,
      'manager'::public.user_role
    );
  EXCEPTION WHEN OTHERS THEN
    v_role := 'manager';
  END;

  INSERT INTO public.profiles (id, email, first_name, last_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    NULLIF(TRIM(NEW.raw_user_meta_data ->> 'first_name'), ''),
    NULLIF(TRIM(NEW.raw_user_meta_data ->> 'last_name'), ''),
    v_role
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    first_name = COALESCE(EXCLUDED.first_name, public.profiles.first_name),
    last_name = COALESCE(EXCLUDED.last_name, public.profiles.last_name),
    updated_at = NOW();

  RETURN NEW;
END;
$$;

-- -----------------------------------------------------------------------------
-- G. TRIGGERS
-- -----------------------------------------------------------------------------
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

DROP TRIGGER IF EXISTS update_profiles_updated_at ON public.profiles;
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

DROP TRIGGER IF EXISTS update_tenants_updated_at ON public.tenants;
CREATE TRIGGER update_tenants_updated_at
  BEFORE UPDATE ON public.tenants
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

DROP TRIGGER IF EXISTS update_payments_updated_at ON public.payments;
CREATE TRIGGER update_payments_updated_at
  BEFORE UPDATE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- -----------------------------------------------------------------------------
-- H. ROW LEVEL SECURITY (RLS)
-- -----------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

-- --- profiles ---
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT TO authenticated
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_select_staff" ON public.profiles;
CREATE POLICY "profiles_select_staff" ON public.profiles
  FOR SELECT TO authenticated
  USING (public.is_staff());

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id);

-- --- tenants ---
DROP POLICY IF EXISTS "tenants_select_staff" ON public.tenants;
CREATE POLICY "tenants_select_staff" ON public.tenants
  FOR SELECT TO authenticated
  USING (public.is_staff());

DROP POLICY IF EXISTS "tenants_insert_staff" ON public.tenants;
CREATE POLICY "tenants_insert_staff" ON public.tenants
  FOR INSERT TO authenticated
  WITH CHECK (public.is_staff());

DROP POLICY IF EXISTS "tenants_update_staff" ON public.tenants;
CREATE POLICY "tenants_update_staff" ON public.tenants
  FOR UPDATE TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

DROP POLICY IF EXISTS "tenants_delete_staff" ON public.tenants;
CREATE POLICY "tenants_delete_staff" ON public.tenants
  FOR DELETE TO authenticated
  USING (public.is_staff());

-- --- payments ---
DROP POLICY IF EXISTS "payments_select_staff" ON public.payments;
CREATE POLICY "payments_select_staff" ON public.payments
  FOR SELECT TO authenticated
  USING (public.is_staff());

DROP POLICY IF EXISTS "payments_insert_staff" ON public.payments;
CREATE POLICY "payments_insert_staff" ON public.payments
  FOR INSERT TO authenticated
  WITH CHECK (public.is_staff());

DROP POLICY IF EXISTS "payments_update_staff" ON public.payments;
CREATE POLICY "payments_update_staff" ON public.payments
  FOR UPDATE TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

DROP POLICY IF EXISTS "payments_delete_staff" ON public.payments;
CREATE POLICY "payments_delete_staff" ON public.payments
  FOR DELETE TO authenticated
  USING (public.is_staff());

-- -----------------------------------------------------------------------------
-- I. DROITS (rôles Supabase)
-- -----------------------------------------------------------------------------
GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;

GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;

GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO postgres, authenticated, service_role;

-- -----------------------------------------------------------------------------
-- J. VÉRIFICATION (résultat attendu dans l'onglet Results)
-- -----------------------------------------------------------------------------
SELECT 'profiles' AS table_name, COUNT(*) AS rows FROM public.profiles
UNION ALL
SELECT 'tenants', COUNT(*) FROM public.tenants
UNION ALL
SELECT 'payments', COUNT(*) FROM public.payments;
