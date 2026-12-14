/**
 * Academy calendar — normalized events derived from courses.ts (blocks),
 * FIPE_SESSIONS and workshops.ts (masterclasses). Never duplicate dates here:
 * the source strings stay in their files, this module only parses them.
 *
 * Course/FIPE dates carry no year ("11-12 Settembre"): the year comes from the
 * cohort (Sep–Dec = start year, Jan–Aug = next year). Day-level dates in the
 * source files are the 2026/27 ones (Cohort 01); later cohorts reuse them
 * shifted by 364 days (same weekday) and are flagged `provisional`.
 * Masterclass dates per edition can be confirmed from the admin catalog
 * (catalog_offers.starts_on/ends_on), which wins over the source/shifted date.
 */
import { COURSES, FIPE_SESSIONS } from "./courses";
import { COHORTS, EDITION, type Cohort } from "./edition";
import {
  MASTERCLASS_LOCATION,
  PUBLIC_WORKSHOPS,
  WORKSHOPS,
  type Workshop,
} from "./workshops";
import {
  LEGACY_EDITION,
  getOffer,
  type Catalog,
  type CatalogOffer,
} from "@/lib/catalog/catalog";

export type CalendarEventType = "block" | "fipe" | "masterclass";

export interface CalendarEvent {
  /** Stable id: `${cohort}-${slug}-${n}`, also the in-page anchor. */
  id: string;
  type: CalendarEventType;
  /** Product slug the event belongs to (ticket `course_id`). */
  slug: string;
  title: string;
  /** Second line, e.g. "Weekend 1 di 2" or the teachers. */
  subtitle: string;
  /** ISO yyyy-mm-dd, inclusive. */
  start: string;
  end: string;
  /** Time slots when known (masterclasses only, from workshops.ts). */
  schedule?: string[];
  /** Venue when known; blocks/FIPE venues are communicated to enrollees. */
  location?: string;
  href: string;
  /** Cohort number for blocks/FIPE; masterclasses are open to everyone. */
  cohort: string;
  provisional: boolean;
}

export const EVENT_TYPE_LABEL: Record<CalendarEventType, string> = {
  block: "Blocco",
  fipe: "FIPE",
  masterclass: "Masterclass",
};

const MONTHS = [
  "gennaio",
  "febbraio",
  "marzo",
  "aprile",
  "maggio",
  "giugno",
  "luglio",
  "agosto",
  "settembre",
  "ottobre",
  "novembre",
  "dicembre",
];

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`;

/** Parse an ISO date as a UTC midnight Date (no timezone drift). */
export const toDate = (isoDate: string) => new Date(`${isoDate}T00:00:00Z`);

function shiftIso(isoDate: string, days: number): string {
  const d = toDate(isoDate);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** First academic year in the source data (Cohort 01 starts in 2026). */
const SOURCE_START_YEAR = 2026;
/** 52 weeks: keeps the weekday when moving dates to a later cohort. */
const YEAR_SHIFT_DAYS = 364;

/** "11-12 Settembre" → [start, end] ISO within the academic year. */
function parseRange(label: string, startYear: number): [string, string] | null {
  const m = label
    .trim()
    .match(/^(\d{1,2})(?:\s*[-–]\s*(\d{1,2}))?\s+(\p{L}+)/u);
  if (!m) return null;
  const month = MONTHS.indexOf(m[3].toLowerCase()) + 1;
  if (month === 0) return null;
  const year = month >= 9 ? startYear : startYear + 1;
  const d1 = Number(m[1]);
  const d2 = m[2] ? Number(m[2]) : d1;
  return [iso(year, month, d1), iso(year, month, d2)];
}

/** "Sabato 19 Settembre 2026" → ISO, or null for "Da definire". */
function parseFullDate(label: string): string | null {
  const m = label.match(/(\d{1,2})\s+(\p{L}+)\s+(\d{4})/u);
  if (!m) return null;
  const month = MONTHS.indexOf(m[2].toLowerCase()) + 1;
  if (month === 0) return null;
  return iso(Number(m[3]), month, Number(m[1]));
}

function cohortStartYear(c: Cohort): number {
  return Number(c.label.slice(0, 4));
}

function cohortEvents(c: Cohort): CalendarEvent[] {
  const startYear = cohortStartYear(c);
  const shift = (startYear - SOURCE_START_YEAR) * YEAR_SHIFT_DAYS;
  const provisional = shift !== 0;
  const events: CalendarEvent[] = [];

  const push = (
    e: Omit<CalendarEvent, "id" | "cohort" | "provisional" | "start" | "end">,
    range: [string, string],
    n: number,
  ) =>
    events.push({
      ...e,
      id: `${c.number}-${e.slug}-${n}`,
      cohort: c.number,
      provisional,
      start: shiftIso(range[0], shift),
      end: shiftIso(range[1], shift),
    });

  for (const b of COURSES.filter((x) => x.type === "block")) {
    b.dates.forEach((label, i) => {
      const range = parseRange(label, SOURCE_START_YEAR);
      if (!range) return;
      push(
        {
          type: "block",
          slug: b.slug,
          title: b.blockName,
          subtitle: `${b.area} · Weekend ${i + 1} di ${b.dates.length}`,
          href: `/percorso/${b.slug}`,
        },
        range,
        i + 1,
      );
    });
  }

  FIPE_SESSIONS.forEach((f, idx) => {
    f.dates.forEach((label, i) => {
      const range = parseRange(label, SOURCE_START_YEAR);
      if (!range) return;
      push(
        {
          type: "fipe",
          slug: f.slug,
          title: f.title,
          subtitle: `Personal Trainer FIPE · Sessione ${idx + 1} di ${FIPE_SESSIONS.length}`,
          href: "/percorso/fipe-personal-trainer",
        },
        range,
        i + 1,
      );
    });
  });

  return events;
}

/** Public URL of a masterclass in a given edition. */
export function masterclassHref(slug: string, edition = LEGACY_EDITION) {
  return edition === LEGACY_EDITION
    ? `/masterclass/${slug}`
    : `/masterclass/${slug}?edizione=${edition}`;
}

/**
 * Calendar event of one masterclass in one edition, null while its date is
 * undefined. Admin dates (offer.startsOn) win; otherwise edition 01 uses the
 * date in workshops.ts and later editions the same date + 52 weeks, flagged
 * provisional.
 */
export function masterclassEvent(
  w: Workshop,
  edition: string = LEGACY_EDITION,
  offer: CatalogOffer | null = null,
): CalendarEvent | null {
  const base = {
    id: edition === LEGACY_EDITION ? `mc-${w.slug}` : `mc-${w.slug}-${edition}`,
    type: "masterclass" as const,
    slug: w.slug,
    title: w.title,
    subtitle: w.trainerLabel,
    location: MASTERCLASS_LOCATION,
    href: masterclassHref(w.slug, edition),
    cohort: edition,
  };
  if (offer?.startsOn) {
    return {
      ...base,
      start: offer.startsOn,
      end: offer.endsOn ?? offer.startsOn,
      schedule: offer.schedule ?? w.schedule,
      provisional: false,
    };
  }
  const day = parseFullDate(w.date);
  if (!day || w.tbd) return null;
  const cohort = COHORTS.find((c) => c.number === edition);
  const shift = cohort
    ? (cohortStartYear(cohort) - SOURCE_START_YEAR) * YEAR_SHIFT_DAYS
    : 0;
  return {
    ...base,
    start: shiftIso(day, shift),
    end: shiftIso(day, shift),
    schedule: w.schedule,
    provisional: shift !== 0,
  };
}

/** Masterclasses shown publicly in an edition: listed in the catalog (or,
 *  without a catalog, the static public list of the source season). */
function editionMasterclasses(
  edition: string,
  catalog?: Catalog,
): { w: Workshop; offer: CatalogOffer | null }[] {
  if (!catalog) {
    return edition === LEGACY_EDITION
      ? PUBLIC_WORKSHOPS.map((w) => ({ w, offer: null }))
      : [];
  }
  return WORKSHOPS.flatMap((w) => {
    const offer = getOffer(catalog, edition, w.slug);
    return offer?.listed && (offer.onSale || offer.inPacks)
      ? [{ w, offer }]
      : [];
  });
}

/** Masterclasses of an edition announced without a date yet. */
export function undatedMasterclasses(
  edition: string = LEGACY_EDITION,
  catalog?: Catalog,
) {
  return editionMasterclasses(edition, catalog)
    .filter(({ w, offer }) => !masterclassEvent(w, edition, offer))
    .map(({ w }) => w);
}

/** All events of one edition, chronological. */
export function getCalendar(
  cohortNumber: string,
  catalog?: Catalog,
): CalendarEvent[] {
  const cohort = COHORTS.find((c) => c.number === cohortNumber);
  if (!cohort) return [];
  const events = cohortEvents(cohort);
  for (const { w, offer } of editionMasterclasses(cohortNumber, catalog)) {
    const e = masterclassEvent(w, cohortNumber, offer);
    if (e) events.push(e);
  }
  return events.sort((a, b) => a.start.localeCompare(b.start));
}

/** The edition running today (enrollees first), else the one on sale. */
export function runningCohort(today: string, catalog?: Catalog): Cohort {
  return (
    COHORTS.find((c) =>
      getCalendar(c.number, catalog).some((e) => e.end >= today),
    ) ?? EDITION
  );
}

/** Product slugs (ticket course_id) → event slugs they give access to. */
export function accessibleEventSlugs(productSlugs: string[]): Set<string> {
  const blocks = COURSES.filter((c) => c.type === "block").map((c) => c.slug);
  const fipe = FIPE_SESSIONS.map((f) => f.slug);
  const out = new Set<string>();
  for (const slug of productSlugs) {
    if (slug === "start") blocks.forEach((b) => out.add(b));
    else if (slug === "pro" || slug === "elite") {
      blocks.forEach((b) => out.add(b));
      fipe.forEach((f) => out.add(f));
    } else if (
      slug === "certificazione-fipe" ||
      slug === "fipe-personal-trainer"
    ) {
      fipe.forEach((f) => out.add(f));
    } else out.add(slug);
  }
  return out;
}

/** Key matching an event to the tickets of its edition. */
export const eventKey = (e: Pick<CalendarEvent, "cohort" | "slug">) =>
  `${e.cohort}|${e.slug}`;

/** `edition|eventSlug` keys a user's tickets give access to: the same product
 *  bought for two editions opens the events of both, and only those. */
export function accessibleEventKeys(
  tickets: { course_id: string | null; edition?: string | null }[],
): Set<string> {
  const out = new Set<string>();
  for (const t of tickets) {
    if (!t.course_id) continue;
    const edition = t.edition || LEGACY_EDITION;
    accessibleEventSlugs([t.course_id]).forEach((slug) =>
      out.add(`${edition}|${slug}`),
    );
  }
  return out;
}

export type EventStatus = "past" | "live" | "upcoming";

export function eventStatus(e: CalendarEvent, todayIso: string): EventStatus {
  if (e.end < todayIso) return "past";
  if (e.start <= todayIso) return "live";
  return "upcoming";
}

/** Whole days from today to the event start (0 = today). */
export function daysUntil(e: CalendarEvent, todayIso: string): number {
  return Math.round(
    (toDate(e.start).getTime() - toDate(todayIso).getTime()) / 86_400_000,
  );
}

/** Today in Italy as ISO yyyy-mm-dd (server may run in UTC). */
export function todayInRome(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Rome",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

const fmt = (opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("it-IT", { timeZone: "UTC", ...opts });
const fmtWeekday = fmt({ weekday: "short" });
const fmtMonthShort = fmt({ month: "short" });
const fmtMonthYear = fmt({ month: "long", year: "numeric" });
const fmtDayMonth = fmt({ day: "numeric", month: "long" });

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Display parts for a date tile: "11–12", "dic", "ven–sab". */
export function dateParts(e: CalendarEvent) {
  const a = toDate(e.start);
  const b = toDate(e.end);
  const single = e.start === e.end;
  return {
    days: single ? `${a.getUTCDate()}` : `${a.getUTCDate()}–${b.getUTCDate()}`,
    month: fmtMonthShort.format(a).replace(".", ""),
    weekdays: single
      ? fmtWeekday.format(a)
      : `${fmtWeekday.format(a)}–${fmtWeekday.format(b)}`,
  };
}

/** "11–12 dicembre 2026", "30 gennaio – 1 febbraio 2027". */
export function dateLabel(e: CalendarEvent): string {
  const a = toDate(e.start);
  const year = a.getUTCFullYear();
  if (e.start === e.end) return `${fmtDayMonth.format(a)} ${year}`;
  const b = toDate(e.end);
  if (a.getUTCMonth() !== b.getUTCMonth()) {
    return `${fmtDayMonth.format(a)} – ${fmtDayMonth.format(b)} ${b.getUTCFullYear()}`;
  }
  return `${a.getUTCDate()}–${fmtDayMonth.format(b)} ${year}`;
}

/** "Dicembre 2026" — month bucket key + label. */
export function monthKey(isoDate: string) {
  return isoDate.slice(0, 7);
}
export function monthLabel(key: string) {
  return cap(fmtMonthYear.format(toDate(`${key}-01`)));
}
