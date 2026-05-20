-- =============================================================================
-- KBS Building — Données de démonstration
-- =============================================================================
-- Exécutez APRÈS supabase_database.sql
-- =============================================================================

INSERT INTO public.tenants (id, first_name, last_name, email, phone, unit_address, monthly_rent, charges, payment_day, lease_start_date, lease_end_date, status, notes)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'Marie', 'Dupont', 'marie.dupont@email.com', '+33 6 12 34 56 78', 'Apt A101 - 15 Avenue des Fleurs, Paris', 850.00, 50.00, 5, '2024-01-01', '2026-12-31', 'active', 'Locataire exemplaire'),
  ('22222222-2222-2222-2222-222222222222', 'Jean', 'Martin', 'jean.martin@email.com', '+33 6 23 45 67 89', 'Apt A102 - 15 Avenue des Fleurs, Paris', 1100.00, 75.00, 1, '2023-06-01', '2026-05-31', 'active', 'Locataire de longue durée'),
  ('33333333-3333-3333-3333-333333333333', 'Sophie', 'Bernard', 'sophie.bernard@email.com', '+33 6 34 56 78 90', 'Apt A202 - 15 Avenue des Fleurs, Paris', 1450.00, 100.00, 10, '2024-03-01', '2027-02-28', 'active', NULL),
  ('44444444-4444-4444-4444-444444444444', 'Pierre', 'Petit', 'pierre.petit@email.com', '+33 6 45 67 89 01', 'Local C001 - 8 Place de la République, Lyon', 3500.00, 300.00, 1, '2023-01-01', '2028-12-31', 'active', 'Bail commercial'),
  ('55555555-5555-5555-5555-555555555555', 'Claire', 'Moreau', 'claire.moreau@email.com', '+33 6 56 78 90 12', 'Apt B101 - 42 Boulevard Haussmann, Paris', 1200.00, 100.00, 5, '2024-09-01', '2025-08-31', 'active', NULL)
ON CONFLICT (id) DO NOTHING;

-- Paiements Marie Dupont
INSERT INTO public.payments (tenant_id, amount_expected, amount_paid, due_date, paid_date, payment_method, status)
VALUES
  ('11111111-1111-1111-1111-111111111111', 900.00, 900.00, '2025-01-05', '2025-01-05', 'virement', 'paid'),
  ('11111111-1111-1111-1111-111111111111', 900.00, 900.00, '2025-02-05', '2025-02-04', 'virement', 'paid'),
  ('11111111-1111-1111-1111-111111111111', 900.00, 900.00, '2025-03-05', '2025-03-03', 'virement', 'paid'),
  ('11111111-1111-1111-1111-111111111111', 900.00, 0.00, '2025-04-05', NULL, NULL, 'pending');

-- Paiements Jean Martin
INSERT INTO public.payments (tenant_id, amount_expected, amount_paid, due_date, paid_date, payment_method, status)
VALUES
  ('22222222-2222-2222-2222-222222222222', 1175.00, 1175.00, '2025-02-01', '2025-02-01', 'virement', 'paid'),
  ('22222222-2222-2222-2222-222222222222', 1175.00, 1175.00, '2025-03-01', '2025-03-01', 'virement', 'paid'),
  ('22222222-2222-2222-2222-222222222222', 1175.00, 600.00, '2025-04-01', '2025-04-05', 'virement', 'partial');

-- Paiements Sophie Bernard
INSERT INTO public.payments (tenant_id, amount_expected, amount_paid, due_date, paid_date, payment_method, status)
VALUES
  ('33333333-3333-3333-3333-333333333333', 1550.00, 1550.00, '2025-03-10', '2025-03-10', 'prelevement', 'paid'),
  ('33333333-3333-3333-3333-333333333333', 1550.00, 0.00, '2025-04-10', NULL, NULL, 'overdue');

-- Paiements Pierre Petit
INSERT INTO public.payments (tenant_id, amount_expected, amount_paid, due_date, paid_date, payment_method, status)
VALUES
  ('44444444-4444-4444-4444-444444444444', 3800.00, 3800.00, '2025-03-01', '2025-03-01', 'virement', 'paid'),
  ('44444444-4444-4444-4444-444444444444', 3800.00, 3800.00, '2025-04-01', '2025-04-02', 'virement', 'paid');

-- Paiements Claire Moreau
INSERT INTO public.payments (tenant_id, amount_expected, amount_paid, due_date, paid_date, payment_method, status)
VALUES
  ('55555555-5555-5555-5555-555555555555', 1300.00, 1300.00, '2025-03-05', '2025-03-04', 'especes', 'paid'),
  ('55555555-5555-5555-5555-555555555555', 1300.00, 0.00, '2025-04-05', NULL, NULL, 'pending');
