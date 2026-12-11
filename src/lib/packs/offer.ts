/**
 * Server-side snapshot of everything that decides what a visitor can buy on
 * /pack and /pack/[slug]: deadlines, live promos and the masterclasses an
 * admin enabled. Pages using it must render per request (force-dynamic),
 * otherwise the values freeze at build time.
 */
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  getDeadlines,
  isPastDeadline,
  type Deadlines,
} from "@/lib/settings/deadlines";
import { getMasterclassVisibility } from "@/lib/settings/masterclass-visibility";
import {
  resolvePublicWorkshops,
  type Workshop,
} from "@/lib/constants/workshops";
import { getBundles, type AcademyProduct } from "@/lib/constants/packs";
import { getActivePromoForProduct } from "@/lib/promos/server";
import { computePromoPricing } from "@/lib/promos/types";

export interface PackPricing {
  original: number;
  final: number;
  promoName?: string;
  promoSubtitle?: string | null;
  /** ISO end of the promo window, drives countdowns. */
  promoEndsAt?: string | null;
}

export interface PackOffer {
  deadlines: Deadlines;
  depositOpen: boolean;
  packClosed: boolean;
  /** Masterclasses selectable inside a bundle (never International). */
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

export async function loadPackOffer(): Promise<PackOffer> {
  const supabase = await createServerSupabaseClient();
  const bundles = getBundles();
  const [deadlines, visibility, prices] = await Promise.all([
    getDeadlines(supabase),
    getMasterclassVisibility(supabase),
    Promise.all(bundles.map(pricingFor)),
  ]);
  return {
    deadlines,
    depositOpen: !isPastDeadline(deadlines.depositPurchase),
    packClosed: isPastDeadline(deadlines.packPurchase),
    workshops: resolvePublicWorkshops(visibility),
    pricing: Object.fromEntries(bundles.map((b, i) => [b.slug, prices[i]])),
  };
}
