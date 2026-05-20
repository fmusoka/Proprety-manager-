-- KBS Building — Espace locataire + messages
-- Exécutez dans Supabase SQL Editor après supabase_database.sql

-- Rôle locataire
ALTER TYPE public.user_role ADD VALUE IF NOT EXISTS 'tenant';

-- Lien compte Auth ↔ fiche locataire
ALTER TABLE public.tenants
  ADD COLUMN IF NOT EXISTS profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_tenants_profile_id ON public.tenants(profile_id);

-- Statut des demandes
DO $$ BEGIN
  CREATE TYPE public.request_status AS ENUM ('open', 'in_progress', 'resolved', 'closed');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- Demandes / messages locataires (besoins dans l'appartement)
CREATE TABLE IF NOT EXISTS public.tenant_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'other',
  status public.request_status NOT NULL DEFAULT 'open',
  staff_reply TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tenant_requests_tenant_id ON public.tenant_requests(tenant_id);
CREATE INDEX IF NOT EXISTS idx_tenant_requests_status ON public.tenant_requests(status);

-- Fonctions RLS
CREATE OR REPLACE FUNCTION public.is_tenant()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'tenant'
  );
$$;

CREATE OR REPLACE FUNCTION public.get_my_tenant_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id FROM public.tenants
  WHERE profile_id = auth.uid()
  LIMIT 1;
$$;

-- Lier le locataire à l'inscription (même email)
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
    role = EXCLUDED.role,
    updated_at = NOW();

  IF v_role = 'tenant' THEN
    UPDATE public.tenants
    SET profile_id = NEW.id, updated_at = NOW()
    WHERE lower(email) = lower(NEW.email)
      AND (profile_id IS NULL OR profile_id = NEW.id);
  END IF;

  RETURN NEW;
END;
$$;

-- RLS locataires : voir sa propre fiche
DROP POLICY IF EXISTS "tenants_select_own" ON public.tenants;
CREATE POLICY "tenants_select_own" ON public.tenants
  FOR SELECT TO authenticated
  USING (profile_id = auth.uid());

-- RLS paiements : locataire voit les siens
DROP POLICY IF EXISTS "payments_select_own" ON public.payments;
CREATE POLICY "payments_select_own" ON public.payments
  FOR SELECT TO authenticated
  USING (tenant_id = public.get_my_tenant_id());

-- RLS demandes
ALTER TABLE public.tenant_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "requests_select_own" ON public.tenant_requests;
CREATE POLICY "requests_select_own" ON public.tenant_requests
  FOR SELECT TO authenticated
  USING (tenant_id = public.get_my_tenant_id());

DROP POLICY IF EXISTS "requests_insert_own" ON public.tenant_requests;
CREATE POLICY "requests_insert_own" ON public.tenant_requests
  FOR INSERT TO authenticated
  WITH CHECK (
    tenant_id = public.get_my_tenant_id()
    AND public.is_tenant()
  );

DROP POLICY IF EXISTS "requests_select_staff" ON public.tenant_requests;
CREATE POLICY "requests_select_staff" ON public.tenant_requests
  FOR SELECT TO authenticated
  USING (public.is_staff());

DROP POLICY IF EXISTS "requests_update_staff" ON public.tenant_requests;
CREATE POLICY "requests_update_staff" ON public.tenant_requests
  FOR UPDATE TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

DROP TRIGGER IF EXISTS update_tenant_requests_updated_at ON public.tenant_requests;
CREATE TRIGGER update_tenant_requests_updated_at
  BEFORE UPDATE ON public.tenant_requests
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

GRANT SELECT, INSERT, UPDATE ON public.tenant_requests TO authenticated;
