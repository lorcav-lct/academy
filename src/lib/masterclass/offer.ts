/**
 * Server-side view of a masterclass IN ONE EDITION for the v27 pages: date
 * status, promo-aware price and whether it can be bought on its own right now.
 * The same masterclass can run in several editions (e.g. January 2027 and
 * January 2028): each listed edition is a separate offer.
 */
import {
  daysUntil,
  eventStatus,
  masterclassEvent,
  masterclassHref,
  todayInRome,
  type CalendarEvent,
} from "@/lib/constants/calendar";
import {
  getMasterclassProducts,
  type AcademyProduct,
} from "@/lib/constants/packs";
import { WORKSHOPS, type Workshop } from "@/lib/constants/workshops";
import {
  LEGACY_EDITION,
  bundleSaleEditions,
  editionLabel,
  getOffer,
  isCatalogManaged,
  productForEdition,
  type Catalog,
} from "@/lib/catalog/catalog";
import { pricingFor, type PackPricing } from "@/lib/packs/offer";

export type MasterclassStatus = "upcoming" | "live" | "past" | "tbd";

export interface MasterclassOffer {
  workshop: Workshop;
  /** Priced for `edition`. */
  product: AcademyProduct | null;
  edition: string;
  editionLabel: string;
  /** null while the price is not defined yet. */
  pricing: PackPricing | null;
  status: MasterclassStatus;
  event: CalendarEvent | null;
  /** Human date ("Sabato 22 gennaio 2028"), "Da definire" when undated. */
  dateLabel: string;
  /** Page URL of this edition. */
  href: string;
  /** Days to the event (upcoming only). */
  daysLeft?: number;
  /** ISO day, for sorting. */
  start?: string;
  buyable: boolean;
  /** Selectable inside the packs of the same edition. */
  inPacks: boolean;
  /** Selectable inside the packs currently on sale (whatever their edition):
   *  drives the "inclusa nei pack" copy. */
  inSalePacks: boolean;
  /** "Sostieni il progetto": a donation sold as a workshop, not an event. */
  donation: boolean;
}

const DONATION_SLUG = "sostieni-progetto";

export function productForWorkshop(slug: string): AcademyProduct | null {
  return getMasterclassProducts().find((p) => p.workshopSlug === slug) ?? null;
}

const fmtFull = new Intl.DateTimeFormat("it-IT", {
  timeZone: "UTC",
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});
const fmtDayMonth = new Intl.DateTimeFormat("it-IT", {
  timeZone: "UTC",
  day: "numeric",
  month: "long",
});
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** "Sabato 22 gennaio 2028", "22–23 gennaio 2028", + "(da confermare)". */
export function eventDateLabel(e: CalendarEvent): string {
  const a = new Date(`${e.start}T00:00:00Z`);
  const b = new Date(`${e.end}T00:00:00Z`);
  let label: string;
  if (e.start === e.end) label = cap(fmtFull.format(a));
  else if (a.getUTCMonth() === b.getUTCMonth())
    label = `${a.getUTCDate()}–${fmtDayMonth.format(b)} ${b.getUTCFullYear()}`;
  else
    label = `${fmtDayMonth.format(a)} – ${fmtDayMonth.format(b)} ${b.getUTCFullYear()}`;
  return e.provisional ? `${label} (da confermare)` : label;
}

export async function loadMasterclassOffer(
  workshop: Workshop,
  catalog: Catalog,
  edition: string = LEGACY_EDITION,
  today = todayInRome(),
): Promise<MasterclassOffer> {
  const base = productForWorkshop(workshop.slug);
  const product = base ? productForEdition(catalog, base, edition) : null;
  const offer = getOffer(catalog, edition, workshop.slug);
  const managed = base ? isCatalogManaged(base) : false;
  const event = masterclassEvent(workshop, edition, offer);
  const status: MasterclassStatus = event ? eventStatus(event, today) : "tbd";
  // tbd = price not confirmed yet (legacy showed no price either).
  const priced = !!product && product.priceCents > 0 && !workshop.tbd;
  const pricing = priced ? await pricingFor(product) : null;
  const donation = workshop.slug === DONATION_SLUG;
  return {
    workshop,
    product,
    edition,
    editionLabel: editionLabel(edition),
    pricing,
    status,
    event,
    dateLabel: event
      ? eventDateLabel(event)
      : donation
        ? workshop.date
        : "Da definire",
    href: masterclassHref(workshop.slug, edition),
    daysLeft:
      event && status === "upcoming" ? daysUntil(event, today) : undefined,
    start: event?.start,
    // Not on sale in this edition, or concluded → not sold on its own.
    buyable:
      priced && (!managed || (offer?.onSale ?? false)) && status !== "past",
    inPacks: !workshop.international && (offer?.inPacks ?? false),
    inSalePacks: inSalePacks(catalog, workshop),
    donation,
  };
}

function inSalePacks(catalog: Catalog, workshop: Workshop): boolean {
  if (workshop.international) return false;
  const packEdition = bundleSaleEditions(catalog).at(-1);
  return packEdition
    ? (getOffer(catalog, packEdition, workshop.slug)?.inPacks ?? false)
    : false;
}

const RANK: Record<MasterclassStatus, number> = {
  live: 0,
  upcoming: 1,
  tbd: 2,
  past: 3,
};

/** Next dates first, then undated, then concluded. */
export function sortOffers(offers: MasterclassOffer[]): MasterclassOffer[] {
  return offers.sort(
    (a, b) =>
      RANK[a.status] - RANK[b.status] ||
      (a.start ?? "").localeCompare(b.start ?? "") ||
      a.workshop.sortOrder - b.workshop.sortOrder ||
      a.edition.localeCompare(b.edition),
  );
}

/** Editions in which a masterclass appears publicly. */
export function listedEditions(catalog: Catalog, slug: string): string[] {
  return catalog.offers
    .filter(
      (o) => o.productSlug === slug && o.listed && (o.onSale || o.inPacks),
    )
    .map((o) => o.edition)
    .sort();
}

/**
 * Every public (masterclass, edition) offer of the catalog.
 * `international`: the International line only, else the standard one.
 */
export async function loadListedMasterclassOffers(
  catalog: Catalog,
  { international }: { international: boolean },
): Promise<MasterclassOffer[]> {
  const today = todayInRome();
  const pairs = WORKSHOPS.filter(
    (w) => !!w.international === international && w.slug !== DONATION_SLUG,
  ).flatMap((w) => listedEditions(catalog, w.slug).map((e) => ({ w, e })));
  const offers = await Promise.all(
    pairs.map(({ w, e }) => loadMasterclassOffer(w, catalog, e, today)),
  );
  return sortOffers(offers);
}
