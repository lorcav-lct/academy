/**
 * Server-side view of a masterclass for the v27 pages: date status, promo-aware
 * price and whether it can be bought on its own right now.
 */
import {
  daysUntil,
  eventStatus,
  masterclassEvent,
  todayInRome,
} from "@/lib/constants/calendar";
import {
  getMasterclassProducts,
  type AcademyProduct,
} from "@/lib/constants/packs";
import type { Workshop } from "@/lib/constants/workshops";
import { pricingFor, type PackPricing } from "@/lib/packs/offer";

export type MasterclassStatus = "upcoming" | "live" | "past" | "tbd";

export interface MasterclassOffer {
  workshop: Workshop;
  product: AcademyProduct | null;
  /** null while the price is not defined yet. */
  pricing: PackPricing | null;
  status: MasterclassStatus;
  /** Days to the event (upcoming only). */
  daysLeft?: number;
  /** ISO day, for sorting. */
  start?: string;
  buyable: boolean;
  /** "Sostieni il progetto": a donation sold as a workshop, not an event. */
  donation: boolean;
}

const DONATION_SLUG = "sostieni-progetto";

export function productForWorkshop(slug: string): AcademyProduct | null {
  return getMasterclassProducts().find((p) => p.workshopSlug === slug) ?? null;
}

export async function loadMasterclassOffer(
  workshop: Workshop,
  today = todayInRome(),
): Promise<MasterclassOffer> {
  const product = productForWorkshop(workshop.slug);
  const event = masterclassEvent(workshop);
  const status: MasterclassStatus = event ? eventStatus(event, today) : "tbd";
  // tbd = price not confirmed yet (legacy showed no price either).
  const priced = !!product && product.priceCents > 0 && !workshop.tbd;
  const pricing = priced ? await pricingFor(product) : null;
  return {
    workshop,
    product,
    pricing,
    status,
    daysLeft:
      event && status === "upcoming" ? daysUntil(event, today) : undefined,
    start: event?.start,
    // A concluded edition is not sold on its own (it stays selectable in packs).
    buyable: priced && !workshop.tbd && status !== "past",
    donation: workshop.slug === DONATION_SLUG,
  };
}

const RANK: Record<MasterclassStatus, number> = {
  live: 0,
  upcoming: 1,
  tbd: 2,
  past: 3,
};

/** Next dates first, then undated, then concluded. */
export async function loadMasterclassOffers(
  workshops: Workshop[],
): Promise<MasterclassOffer[]> {
  const today = todayInRome();
  const offers = await Promise.all(
    workshops.map((w) => loadMasterclassOffer(w, today)),
  );
  return offers.sort(
    (a, b) =>
      RANK[a.status] - RANK[b.status] ||
      (a.start ?? "").localeCompare(b.start ?? "") ||
      a.workshop.sortOrder - b.workshop.sortOrder,
  );
}
