-- Migration : passage à la gestion des loyers uniquement
-- À exécuter si vous aviez l'ancien schéma ImmoGestion Pro

-- Ajouter les colonnes de loyer sur tenants
ALTER TABLE public.tenants
  ADD COLUMN IF NOT EXISTS unit_address TEXT,
  ADD COLUMN IF NOT EXISTS monthly_rent DECIMAL(10, 2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS charges DECIMAL(10, 2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS payment_day INTEGER DEFAULT 1,
  ADD COLUMN IF NOT EXISTS lease_start_date DATE,
  ADD COLUMN IF NOT EXISTS lease_end_date DATE,
  ADD COLUMN IF NOT EXISTS status tenant_status DEFAULT 'active';

-- Créer le type tenant_status si absent
DO $$ BEGIN
  CREATE TYPE tenant_status AS ENUM ('active', 'inactive');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- Rendre contract_id optionnel puis supprimer la contrainte
ALTER TABLE public.payments DROP CONSTRAINT IF EXISTS payments_contract_id_fkey;
ALTER TABLE public.payments ALTER COLUMN contract_id DROP NOT NULL;

-- Optionnel : supprimer les anciennes tables
-- DROP TABLE IF EXISTS public.activity_log CASCADE;
-- DROP TABLE IF EXISTS public.payments CASCADE;
-- DROP TABLE IF EXISTS public.contracts CASCADE;
-- DROP TABLE IF EXISTS public.units CASCADE;
-- DROP TABLE IF EXISTS public.properties CASCADE;
-- DROP TABLE IF EXISTS public.land_parcels CASCADE;
