/**
 * Academy editions (cohorts) — single source for every edition-dependent label.
 *
 * The home stays cohort-agnostic and only links to the current cohort's
 * landing (/cohort/[number]). A new edition = a new entry in COHORTS + bump
 * CURRENT_COHORT.
 *
 * 2027/28 dates are the 2026/27 calendar shifted by one year at season
 * granularity. Day-level dates (courses.ts / workshops.ts) are NOT shifted yet:
 * they also feed account tickets and masterclass ordering, so they move when
 * the Percorso/Masterclass pages are redesigned.
 */
export interface Cohort {
  /** Two-digit cohort number, also the URL segment: /cohort/02 */
  number: string;
  /** Short academic-year label, e.g. "2027/28". */
  label: string;
  /** Long label with spaced slash, used in eyebrows. */
  labelLong: string;
  startMonth: string;
  enrollmentOpen: boolean;
  seats: number;
  /** Season per block, keyed by course slug. */
  seasons: Record<string, string>;
}

export const COHORTS: Cohort[] = [
  {
    number: "01",
    label: "2026/27",
    labelLong: "2026 / 2027",
    startMonth: "Settembre 2026",
    enrollmentOpen: false,
    seats: 30,
    seasons: {
      function: "Autunno 2026",
      strength: "Inverno 2026/27",
      science: "Primavera 2027",
    },
  },
  {
    number: "02",
    label: "2027/28",
    labelLong: "2027 / 2028",
    startMonth: "Settembre 2027",
    enrollmentOpen: true,
    seats: 30,
    seasons: {
      function: "Autunno 2027",
      strength: "Inverno 2027/28",
      science: "Primavera 2028",
    },
  },
];

const CURRENT_COHORT_NUMBER = "02";

export function getCohort(number: string): Cohort | undefined {
  return COHORTS.find((c) => c.number === number);
}

/** The edition currently on sale. */
export const EDITION: Cohort = getCohort(CURRENT_COHORT_NUMBER)!;

/** Cohorts with a public landing: the current one (always linked from the
 *  home/footer, even after enrolment closes) plus any open for enrolment. */
export const LANDING_COHORTS = COHORTS.filter(
  (c) => c.enrollmentOpen || c.number === EDITION.number,
);

export const cohortHref = (c: Cohort) => `/cohort/${c.number}`;
export const cohortName = (c: Cohort) => `Cohort ${c.number}`;
export const enrollmentLabel = (c: Cohort) =>
  c.enrollmentOpen ? "Iscrizioni Aperte" : "Iscrizioni Chiuse";
