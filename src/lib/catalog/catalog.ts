/**
 * Catalog per edition — what is on sale, at what price and on which dates, per
 * cohort. Product content stays in the TS constants; the per-edition state
 * lives in catalog_offers / catalog_editions (migration 034), edited from
 * /admin/contenuti/catalogo.
 *
 * Pure/isomorphic: `loadCatalog` takes any Supabase client and the helpers are
 * plain functions, so server pages, route handlers and client components share
 * the same rules. Server code should use `getCatalog()` from ./server.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { COHORTS, EDITION, getCohort } from "@/lib/constants/edition";
import {
  PRODUCTS,
  getProductBySlug,
  type AcademyProduct,
} from "@/lib/constants/packs";
import { WORKSHOPS, type Workshop } from "@/lib/constants/workshops";
import {
  getMasterclassVisibility,
  type MasterclassVisibilityMap,
} from "@/lib/settings/masterclass-visibility";
import {
  getDeadlines,
  isPastDeadline,
  type Deadlines,
} from "@/lib/settings/deadlines";

/** Orders/tickets created before migration 034 have no edition: they are 01. */
export const LEGACY_EDITION = "01";
export const FIPE_SLUG = "fipe-personal-trainer";
const DONATION_SLUG = "sostieni-progetto";

export interface CatalogOffer {
  edition: string;
  productSlug: string;
  /** Buyable (packs, FIPE) / buyable on its own (masterclasses). */
  onSale: boolean;
  /** Shown in public listings; false = direct URL only. */
  listed: boolean;
  /** Masterclasses: selectable inside the packs of the same edition. */
  inPacks: boolean;
  /** null = list price from the constants. */
  priceCents: number | null;
  /** ISO days; null = date from the constants / provisional shift. */
  startsOn: string | null;
  endsOn: string | null;
  schedule: string[] | null;
}

export interface EditionSettings {
  edition: string;
  /** ISO days, null = no deadline. */
  packPurchase: string | null;
  depositPurchase: string | null;
  depositBalance: string | null;
  depositEnabled: boolean;
}

export interface Catalog {
  offers: CatalogOffer[];
  editions: EditionSettings[];
  /** "legacy" = tables missing (migration 034 not applied), state derived
   *  from the old site_settings keys. Read-only in the admin. */
  source: "db" | "legacy";
}

export const editionOf = (value: string | null | undefined): string =>
  value || LEGACY_EDITION;

export const isKnownEdition = (value: unknown): value is string =>
  typeof value === "string" && COHORTS.some((c) => c.number === value);

export const editionLabel = (edition: string | null | undefined): string => {
  const e = editionOf(edition);
  return getCohort(e)?.label ?? e;
};

/** Products whose availability is driven by the catalog. The rest (single
 *  blocks, donation, FIPE certification) keep their static rules. */
export function isCatalogManaged(p: AcademyProduct): boolean {
  if (p.type === "bundle") return true;
  if (p.slug === FIPE_SLUG) return true;
  return p.type === "workshop" && p.slug !== DONATION_SLUG;
}

export const MANAGED_PRODUCTS: AcademyProduct[] =
  PRODUCTS.filter(isCatalogManaged);

// ─── Loading ────────────────────────────────────────────────────────────────

interface OfferRow {
  edition: string;
  product_slug: string;
  on_sale: boolean;
  listed: boolean;
  in_packs: boolean;
  price_cents: number | null;
  starts_on: string | null;
  ends_on: string | null;
  schedule: string[] | null;
}

interface EditionRow {
  edition: string;
  pack_purchase_deadline: string | null;
  deposit_purchase_deadline: string | null;
  deposit_balance_deadline: string | null;
  deposit_enabled: boolean;
}

const mapOffer = (r: OfferRow): CatalogOffer => ({
  edition: r.edition,
  productSlug: r.product_slug,
  onSale: r.on_sale,
  listed: r.listed,
  inPacks: r.in_packs,
  priceCents: r.price_cents,
  startsOn: r.starts_on,
  endsOn: r.ends_on,
  schedule: r.schedule && r.schedule.length > 0 ? r.schedule : null,
});

const mapEdition = (r: EditionRow): EditionSettings => ({
  edition: r.edition,
  packPurchase: r.pack_purchase_deadline,
  depositPurchase: r.deposit_purchase_deadline,
  depositBalance: r.deposit_balance_deadline,
  depositEnabled: r.deposit_enabled,
});

/**
 * Same rules as the migration-034 seed, computed from the pre-034 settings.
 * Keeps the site selling exactly as before while the migration is pending.
 */
export function legacyCatalog(
  visibility: MasterclassVisibilityMap,
  deadlines: Deadlines,
): Catalog {
  const offers: CatalogOffer[] = [];
  const base = {
    priceCents: null,
    startsOn: null,
    endsOn: null,
    schedule: null,
  };
  for (const p of MANAGED_PRODUCTS) {
    if (p.type === "workshop") {
      const key = p.workshopSlug ?? p.slug;
      const visible = p.adminToggleable
        ? (visibility[key] ?? !p.hidden)
        : !p.hidden;
      const inPacks = visible && !p.international;
      offers.push(
        {
          ...base,
          edition: "01",
          productSlug: p.slug,
          onSale: visible,
          listed: visible,
          inPacks,
        },
        {
          ...base,
          edition: "02",
          productSlug: p.slug,
          onSale: false,
          listed: false,
          inPacks,
        },
      );
    } else {
      for (const edition of ["01", "02"]) {
        offers.push({
          ...base,
          edition,
          productSlug: p.slug,
          onSale: edition === "02",
          listed: true,
          inPacks: false,
        });
      }
    }
  }
  return {
    offers,
    editions: [
      {
        edition: "01",
        packPurchase: deadlines.packPurchase,
        depositPurchase: deadlines.depositPurchase,
        depositBalance: deadlines.depositBalance,
        depositEnabled: false,
      },
      {
        edition: "02",
        packPurchase: deadlines.packPurchase,
        depositPurchase: deadlines.depositPurchase,
        depositBalance: deadlines.depositBalance,
        depositEnabled: true,
      },
    ],
    source: "legacy",
  };
}

/** PostgREST/Postgres codes for "table does not exist". */
const MISSING_TABLE = new Set(["PGRST205", "42P01"]);

export async function loadCatalog(supabase: SupabaseClient): Promise<Catalog> {
  const [offersRes, editionsRes] = await Promise.all([
    supabase.from("catalog_offers").select("*"),
    supabase.from("catalog_editions").select("*"),
  ]);
  const error = offersRes.error ?? editionsRes.error;
  if (error) {
    // Only a missing table means "migration 034 pending". Any other error must
    // not silently sell under the old rules (and without editions).
    if (!MISSING_TABLE.has(error.code)) {
      throw new Error(`Catalog unavailable: ${error.message}`);
    }
    const [visibility, deadlines] = await Promise.all([
      getMasterclassVisibility(supabase),
      getDeadlines(supabase),
    ]);
    return legacyCatalog(visibility, deadlines);
  }
  return {
    offers: ((offersRes.data ?? []) as OfferRow[]).map(mapOffer),
    editions: ((editionsRes.data ?? []) as EditionRow[]).map(mapEdition),
    source: "db",
  };
}

/** `{ edition }` for an orders/tickets write, or nothing while migration 034
 *  (which adds the column together with the catalog tables) is pending. */
export function editionColumn(
  catalog: Catalog,
  edition: string,
): { edition?: string } {
  return catalog.source === "db" ? { edition } : {};
}

// ─── Queries ────────────────────────────────────────────────────────────────

export function getOffer(
  catalog: Catalog,
  edition: string,
  slug: string,
): CatalogOffer | null {
  return (
    catalog.offers.find(
      (o) => o.edition === edition && o.productSlug === slug,
    ) ?? null
  );
}

export function getEditionSettings(
  catalog: Catalog,
  edition: string,
): EditionSettings {
  return (
    catalog.editions.find((e) => e.edition === edition) ?? {
      edition,
      packPurchase: null,
      depositPurchase: null,
      depositBalance: null,
      depositEnabled: true,
    }
  );
}

/** Past the end of an optional deadline (null = never). */
export const isPast = (day: string | null): boolean =>
  day ? isPastDeadline(day) : false;

/** Admin price override for the edition, null when it uses the list price.
 *  Only an override switches the Stripe line item to inline `price_data`. */
export function priceOverride(
  catalog: Catalog,
  edition: string,
  slug: string,
): number | null {
  return getOffer(catalog, edition, slug)?.priceCents ?? null;
}

/** List price for the edition (admin override or constants). */
export function offerPriceCents(
  product: AcademyProduct,
  offer: CatalogOffer | null,
): number {
  return offer?.priceCents ?? product.priceCents;
}

/** The product with its price for the given edition. Everything downstream
 *  (promos, balance discounts, Meta events) reads `priceCents`. */
export function productForEdition(
  catalog: Catalog,
  product: AcademyProduct,
  edition: string,
): AcademyProduct {
  const priceCents = offerPriceCents(
    product,
    getOffer(catalog, edition, product.slug),
  );
  return priceCents === product.priceCents
    ? product
    : { ...product, priceCents };
}

/** Editions in which the product can be bought, oldest first. */
export function saleEditions(catalog: Catalog, slug: string): string[] {
  return catalog.offers
    .filter((o) => o.productSlug === slug && o.onSale)
    .map((o) => o.edition)
    .sort();
}

/**
 * Edition a new purchase of `product` belongs to, or null if it is not on sale.
 * Managed products: the requested edition when on sale, else (no request) the
 * oldest edition on sale. Unmanaged products follow the current edition.
 */
export function resolveSaleEdition(
  catalog: Catalog,
  product: AcademyProduct,
  requested?: unknown,
): string | null {
  if (!isCatalogManaged(product)) {
    return isKnownEdition(requested) ? requested : EDITION.number;
  }
  const editions = saleEditions(catalog, product.slug);
  if (isKnownEdition(requested)) {
    return editions.includes(requested) ? requested : null;
  }
  return editions[0] ?? null;
}

/** Masterclasses selectable inside the packs of `edition` (never International). */
export function packMasterclasses(
  catalog: Catalog,
  edition: string,
): Workshop[] {
  return WORKSHOPS.filter((w) => {
    if (w.international) return false;
    const product = getProductBySlug(w.slug);
    if (!product || !isCatalogManaged(product)) return false;
    return getOffer(catalog, edition, product.slug)?.inPacks ?? false;
  });
}

/** Editions where the bundle is listed publicly and buyable, oldest first. */
export function bundleSaleEditions(catalog: Catalog): string[] {
  const set = new Set(
    catalog.offers
      .filter((o) => {
        const p = getProductBySlug(o.productSlug);
        return p?.type === "bundle" && o.onSale;
      })
      .map((o) => o.edition),
  );
  return Array.from(set).sort();
}
