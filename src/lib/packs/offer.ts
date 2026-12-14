/**
 * Server-side snapshot of everything that decides what a visitor can buy on
 * /pack and /pack/[slug] for ONE edition: catalog state (on sale, listed,
 * price), the edition's deadlines, live promos and the masterclasses selectable
 * in that edition's packs. Pages using it must render per request
 * (force-dynamic), otherwise the values freeze at build time.
 */
import { formatDeadline } from "@/lib/settings/deadlines";
import { type Workshop } from "@/lib/constants/workshops";
import { getBundles, type AcademyProduct } from "@/lib/constants/packs";
import { EDITION, getCohort, type Cohort } from "@/lib/constants/edition";
import { getActivePromoForProduct } from "@/lib/promos/server";
import { computePromoPricing } from "@/lib/promos/types";
import { getCatalog } from "@/lib/catalog/server";
import {
  bundleSaleEditions,
  getEditionSettings,
  getOffer,
  isKnownEdition,
  isPast,
  packMasterclasses,
  productForEdition,
} from "@/lib/catalog/catalog";

export interface PackPricing {
  original: number;
  final: number;
  promoName?: string;
  promoSubtitle?: string | null;
  /** ISO end of the promo window, drives countdowns. */
  promoEndsAt?: string | null;
}

export interface PackOffer {
  edition: string;
  cohort: Cohort;
  /** Human deadlines of the edition ("" = none). */
  deadlines: { packPurchase: string; depositBalance: string };
  depositOpen: boolean;
  /** Whole edition closed: past the pack deadline or no pack on sale. */
  packClosed: boolean;
  /** Per bundle: not buyable right now. */
  closed: Record<string, boolean>;
  /** Bundles listed in this edition, priced for it. */
  bundles: AcademyProduct[];
  /** Masterclasses selectable inside this edition's bundles (never International). */
  workshops: Workshop[];
  pricing: Record<string, PackPricing>;
}

export async function pricingFor(
  product: AcademyProduct,
): Promise<PackPricing> {
  const original = product.priceCents;
  const promo = await getActivePromoForProduct(product.slug).catch(() => null);
  if (!promo || original <= 0) return { original, final: original };
  const p = computePromoPricing(promo, original);
  if (p.discount <= 0) return { original, final: original };
  return {
    original,
    final: p.final,
    promoName: promo.name,
    promoSubtitle: promo.subtitle,
    promoEndsAt: promo.ends_at,
  };
}

/**
 * `edition`: the requested one when known, else the latest edition with a pack
 * on sale, else the current edition.
 */
export async function loadPackOffer(edition?: string): Promise<PackOffer> {
  const catalog = await getCatalog();
  const ed = isKnownEdition(edition)
    ? edition
    : (bundleSaleEditions(catalog).at(-1) ?? EDITION.number);
  const settings = getEditionSettings(catalog, ed);
  const deadlineClosed = isPast(settings.packPurchase);

  const all = getBundles().map((b) => ({
    product: productForEdition(catalog, b, ed),
    offer: getOffer(catalog, ed, b.slug),
  }));
  const closed = Object.fromEntries(
    all.map(({ product, offer }) => [
      product.slug,
      deadlineClosed || !(offer?.onSale ?? false),
    ]),
  );
  const listed = all.filter(({ offer }) => offer?.listed ?? true);
  const prices = await Promise.all(all.map(({ product }) => pricingFor(product)));

  return {
    edition: ed,
    cohort: getCohort(ed) ?? EDITION,
    deadlines: {
      packPurchase: settings.packPurchase
        ? formatDeadline(settings.packPurchase)
        : "",
      depositBalance: settings.depositBalance
        ? formatDeadline(settings.depositBalance)
        : "",
    },
    depositOpen: settings.depositEnabled && !isPast(settings.depositPurchase),
    packClosed: all.every(({ product }) => closed[product.slug]),
    closed,
    bundles: listed.map(({ product }) => product),
    workshops: packMasterclasses(catalog, ed),
    pricing: Object.fromEntries(
      all.map(({ product }, i) => [product.slug, prices[i]]),
    ),
  };
}
