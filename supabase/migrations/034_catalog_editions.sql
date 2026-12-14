-- Catalog per edition (annualità / cohort).
--
-- Product CONTENT (names, copy, teachers, Stripe products) stays in TS constants
-- (src/lib/constants/*). What changes year by year lives here, editable from
-- /admin/contenuti/catalogo:
--   catalog_editions : per-edition deadlines + caparra switch
--   catalog_offers   : per (edition, product) sale state, price and dates
-- Orders and tickets now carry the edition they belong to, so the same slug
-- (e.g. "pro", "master-strength") can be sold again in a later year without
-- mixing classes, tickets or duplicate-purchase checks.
--
-- Additive only: the code on `main` keeps working (it ignores these objects and
-- still reads site_settings deadlines / masterclass_enabled_overrides).
-- Edition ids are the cohort numbers of src/lib/constants/edition.ts ("01", "02").

-- ─── Editions ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.catalog_editions (
  edition                   TEXT PRIMARY KEY,
  -- ISO dates, NULL = no deadline.
  pack_purchase_deadline    DATE,
  deposit_purchase_deadline DATE,
  deposit_balance_deadline  DATE,
  deposit_enabled           BOOLEAN NOT NULL DEFAULT TRUE,
  created_at                TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at                TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── Offers ──────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.catalog_offers (
  edition       TEXT NOT NULL,
  product_slug  TEXT NOT NULL,
  -- Buyable (packs, FIPE) / buyable on its own (masterclasses).
  on_sale       BOOLEAN NOT NULL DEFAULT FALSE,
  -- Shown in public listings; FALSE = reachable only by direct URL.
  listed        BOOLEAN NOT NULL DEFAULT TRUE,
  -- Masterclasses only: selectable inside the packs of the SAME edition.
  in_packs      BOOLEAN NOT NULL DEFAULT FALSE,
  -- NULL = list price from the TS constants.
  price_cents   INT CHECK (price_cents IS NULL OR price_cents > 0),
  -- Masterclass dates. NULL = date from the TS constants (edition 01) or the
  -- provisional +364 days shift (later editions).
  starts_on     DATE,
  ends_on       DATE,
  schedule      TEXT[],
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (edition, product_slug),
  CHECK (ends_on IS NULL OR starts_on IS NULL OR ends_on >= starts_on)
);

CREATE INDEX IF NOT EXISTS idx_catalog_offers_product
  ON public.catalog_offers(product_slug);

-- ─── RLS: public read (pages render the catalog), admin write ────────────────
ALTER TABLE public.catalog_editions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.catalog_offers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read catalog editions" ON public.catalog_editions;
CREATE POLICY "Public read catalog editions"
  ON public.catalog_editions FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admin write catalog editions" ON public.catalog_editions;
CREATE POLICY "Admin write catalog editions"
  ON public.catalog_editions FOR ALL
  USING (public.get_user_role() = 'admin')
  WITH CHECK (public.get_user_role() = 'admin');

DROP POLICY IF EXISTS "Public read catalog offers" ON public.catalog_offers;
CREATE POLICY "Public read catalog offers"
  ON public.catalog_offers FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admin write catalog offers" ON public.catalog_offers;
CREATE POLICY "Admin write catalog offers"
  ON public.catalog_offers FOR ALL
  USING (public.get_user_role() = 'admin')
  WITH CHECK (public.get_user_role() = 'admin');

-- ─── Edition on transactional rows ───────────────────────────────────────────
-- Nullable on purpose: rows inserted by code that predates this migration stay
-- NULL and the app reads NULL as edition "01".
ALTER TABLE public.orders  ADD COLUMN IF NOT EXISTS edition TEXT;
ALTER TABLE public.tickets ADD COLUMN IF NOT EXISTS edition TEXT;

UPDATE public.orders  SET edition = '01' WHERE edition IS NULL;
UPDATE public.tickets SET edition = '01' WHERE edition IS NULL;

CREATE INDEX IF NOT EXISTS idx_orders_edition  ON public.orders(edition);
CREATE INDEX IF NOT EXISTS idx_tickets_edition ON public.tickets(edition);

COMMENT ON COLUMN public.orders.edition IS
  'Cohort number the order belongs to (src/lib/constants/edition.ts). NULL = 01.';
COMMENT ON COLUMN public.tickets.edition IS
  'Cohort number the ticket belongs to. NULL = 01.';

-- ─── Seed: reproduce what is buyable today ───────────────────────────────────
-- 01 (2026/27, running): packs closed (caparra balance deadline kept),
--     masterclasses on their 2026/27 dates with the current admin visibility.
-- 02 (2027/28, enrolling): packs + FIPE on sale with today's global deadlines,
--     masterclasses selectable in packs (same visibility) but not sold on their
--     own until the admin confirms their 2027/28 dates.
-- Both editions start from today's global deadlines: 02 sells with them, 01
-- keeps the balance deadline of the caparre already paid (its packs are off).
INSERT INTO public.catalog_editions
  (edition, pack_purchase_deadline, deposit_purchase_deadline,
   deposit_balance_deadline, deposit_enabled)
SELECT
  e.edition,
  (SELECT NULLIF(value, '')::date FROM public.site_settings WHERE key = 'pack_purchase_deadline'),
  (SELECT NULLIF(value, '')::date FROM public.site_settings WHERE key = 'deposit_purchase_deadline'),
  (SELECT NULLIF(value, '')::date FROM public.site_settings WHERE key = 'deposit_balance_deadline'),
  e.edition = '02'
FROM (VALUES ('01'), ('02')) AS e(edition)
ON CONFLICT (edition) DO NOTHING;

-- Bundles + FIPE
INSERT INTO public.catalog_offers (edition, product_slug, on_sale, listed, in_packs)
SELECT e.edition, p.slug, e.edition = '02', TRUE, FALSE
FROM (VALUES ('01'), ('02')) AS e(edition),
     (VALUES ('start'), ('pro'), ('elite'), ('fipe-personal-trainer')) AS p(slug)
ON CONFLICT (edition, product_slug) DO NOTHING;

-- Masterclasses: current visibility = admin override ?? static default.
WITH overrides AS (
  SELECT value::jsonb AS v
  FROM public.site_settings
  WHERE key = 'masterclass_enabled_overrides'
),
mc(slug, default_visible, international) AS (
  VALUES
    ('master-functional-bulgarian',      TRUE,  FALSE),
    ('master-strength',                  TRUE,  FALSE),
    ('master-calcio',                    TRUE,  FALSE),
    ('master-volley',                    TRUE,  FALSE),
    ('master-tennis',                    TRUE,  FALSE),
    ('master-rugby',                     FALSE, FALSE),
    ('master-running',                   TRUE,  FALSE),
    ('master-nuoto',                     TRUE,  FALSE),
    ('master-strength-conditioning-int', TRUE,  TRUE)
),
resolved AS (
  SELECT
    mc.slug,
    mc.international,
    COALESCE(((SELECT v FROM overrides) ->> mc.slug)::boolean, mc.default_visible) AS visible
  FROM mc
)
INSERT INTO public.catalog_offers (edition, product_slug, on_sale, listed, in_packs)
SELECT '01', slug, visible, visible, visible AND NOT international FROM resolved
UNION ALL
SELECT '02', slug, FALSE, FALSE, visible AND NOT international FROM resolved
ON CONFLICT (edition, product_slug) DO NOTHING;
