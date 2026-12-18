import type { MasterclassVisibilityMap } from "@/lib/settings/masterclass-visibility";

export interface Workshop {
  slug: string;
  title: string;
  subtitle: string;
  focus: string;
  duration: string;
  date: string;
  teacherSlugs: string[];
  sortOrder: number;
  trainerLabel: string;
  tbd?: boolean;
  /** Se true, viene escluso da listing pubbliche e selezione bundle.
   *  La pagina detail resta accessibile via URL diretto. */
  hidden?: boolean;
  /** Se true, l'admin può abilitare/disabilitare questa masterclass dalla UI. */
  adminToggleable?: boolean;
  /** Se true, è una Masterclass International: categoria dedicata nella pagina
   *  /masterclass, NON inclusa nei pack, offerte gestite separatamente
   *  (promo product_type = "masterclass_international"). */
  international?: boolean;
  /** Fasce orarie della giornata, mostrate nella pagina detail sotto la sede. */
  schedule?: string[];
  /** Nome della sede (es. "HQ Lacertosus"), mostrato prima dell'indirizzo
   *  insieme al link "Indicazioni" verso Google Maps. */
  venue?: string;
}

/** Sede unica di tutte le masterclass in presenza — mostrata sotto la data. */
export const MASTERCLASS_LOCATION = "Via Benjamin Franklin 31, Parma";

export const MASTERCLASS_DIRECTIONS_URL = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
  MASTERCLASS_LOCATION,
)}`;

export const WORKSHOPS: Workshop[] = [
  {
    slug: "master-functional-bulgarian",
    title: "Functional Movement & Bulgarian",
    subtitle: "Masterclass — Metodo Bulgaro e Functional Training",
    focus: "Metodo bulgaro avanzato e pattern di movimento funzionale",
    duration: "1-2 giornate",
    date: "Sabato 19 Settembre 2026",
    teacherSlugs: ["ivan-ivanov"],
    trainerLabel: "Ivan Ivanov",
    schedule: ["9:30 - 12:30", "14:00 - 17:30"],
    sortOrder: 1,
    adminToggleable: true,
  },
  {
    slug: "master-strength",
    title: "Strength Avanzato",
    subtitle:
      "Advanced Strength Programming — Programmazione dell'Allenamento della Forza",
    focus: "Tecnica avanzata di forza, programmazione e performance",
    duration: "1-2 giornate",
    date: "Sabato 23 Gennaio 2027",
    teacherSlugs: ["andrea-quarto"],
    trainerLabel: "Andrea Quarto",
    venue: "HQ Lacertosus",
    schedule: ["Ritrovo ore 8:45", "Inizio workshop ore 9:00"],
    sortOrder: 5,
    adminToggleable: true,
  },
  {
    slug: "master-calcio",
    title: "Preparazione Fisica Calcio",
    subtitle:
      "Elite Football Rehab Master — Prevenzione, Recupero e Ritorno alla Massima Performance",
    focus: "Preparazione atletica e performance management nel calcio d'élite",
    duration: "1-2 giornate",
    date: "Sabato 17 Aprile 2027",
    teacherSlugs: ["luca-collino"],
    trainerLabel: "Luca Collino",
    sortOrder: 7,
    adminToggleable: true,
  },
  {
    slug: "master-volley",
    title: "Preparazione Fisica Pallavolo",
    subtitle:
      "Masterclass — Il lavoro atletico e la programmazione nella pallavolo di alto livello",
    focus:
      "Lavoro atletico e programmazione della preparazione fisica nella pallavolo di alto livello",
    duration: "1-2 giornate",
    date: "Sabato 3 Ottobre 2026",
    teacherSlugs: ["oscar-berti", "giuseppe-ferruccio"],
    trainerLabel: "Oscar Berti + Giuseppe Ferruccio",
    schedule: ["9:30 - 12:00", "13:00 - 15:00"],
    sortOrder: 2,
    adminToggleable: true,
  },
  {
    slug: "master-tennis",
    title: "Preparazione Fisica Tennis",
    subtitle: "Masterclass — Performance e Preparazione Atletica nel Tennis",
    focus:
      "Preparazione fisica, performance e metodologie applicate al tennis di alto livello",
    duration: "1 giornata",
    date: "Venerdì 27 Novembre 2026",
    teacherSlugs: ["dragoljub-kladarin", "leandro-mosconi"],
    trainerLabel: "Dragoljub Kladarin + Leandro Mosconi",
    schedule: ["10:00 - 17:00"],
    sortOrder: 3,
    adminToggleable: true,
  },
  {
    slug: "master-rugby",
    title: "Rugby",
    subtitle: "Masterclass — Preparazione Fisica Rugby",
    focus: "Preparazione atletica specifica per il rugby",
    duration: "1-2 giornate",
    date: "Da definire",
    teacherSlugs: [],
    trainerLabel: "Ospite internazionale",
    sortOrder: 8,
    hidden: true,
    adminToggleable: true,
  },
  {
    slug: "master-running",
    title: "Triathlon Swim Bike Run",
    subtitle: "Swim Bike & Run — Endurance e Long Distance",
    focus:
      "Fisiologia, forza e bike fitting nel triathlon di lunga distanza e nell'endurance",
    duration: "1-2 giornate",
    date: "Sabato 28 Novembre 2026",
    teacherSlugs: ["ivan-pellizzari"],
    trainerLabel: "Ivan Pelizzari",
    sortOrder: 4,
    adminToggleable: true,
  },
  {
    slug: "master-nuoto",
    title: "Nuoto",
    subtitle: "Masterclass — S&C per il Nuoto d'élite",
    focus:
      "Preparazione fisica per il nuoto agonistico, dalla nazionale ai giovani talenti",
    duration: "1 giornata",
    date: "Sabato 27 Febbraio 2027",
    teacherSlugs: ["marco-magnani", "riccardo-aimini"],
    trainerLabel: "Marco Magnani + Riccardo Aimini",
    sortOrder: 6,
    adminToggleable: true,
  },
  // ───────── MASTERCLASS INTERNATIONAL ─────────
  // Categoria dedicata: NON inclusa nei pack, offerte separate.
  // TODO(go-live): confermare title/subtitle/focus/date e togliere `tbd`
  // dopo aver creato il Price su Stripe (vedi packs.ts stripePriceId).
  {
    slug: "master-strength-conditioning-int",
    title: "Science-Based Strength & Conditioning",
    subtitle:
      "International Masterclass — Strength & Conditioning basato sull'evidenza",
    focus:
      "Metodi di strength & conditioning basati sull'evidenza, applicati alla performance reale",
    duration: "1-2 giornate",
    date: "Da definire",
    teacherSlugs: ["alexander-puig"],
    trainerLabel: "Alexander Puig",
    sortOrder: 1,
    international: true,
    adminToggleable: true,
    tbd: true,
  },

  // Permanently hidden — not admin-toggleable
  {
    slug: "sostieni-progetto",
    title: "Sostieni il Progetto",
    subtitle: "Un contributo che fa la differenza",
    focus:
      "Una donazione simbolica per supportare la crescita di Lacertosus Academy",
    duration: "Una tantum",
    date: "—",
    teacherSlugs: [],
    trainerLabel: "Il team Lacertosus Academy",
    sortOrder: 999,
    hidden: true,
  },
];

/** Lista pubblica statica — TUTTE le voci pubbliche (Pro + International).
 *  Usata da sitemap, griglia docenti, footer, preview home. */
export const PUBLIC_WORKSHOPS = WORKSHOPS.filter((w) => !w.hidden);

/** Solo le Masterclass Pro pubbliche (International escluse). */
export const PUBLIC_STANDARD_WORKSHOPS = WORKSHOPS.filter(
  (w) => !w.hidden && !w.international,
);

/** Solo le Masterclass International pubbliche. */
export const PUBLIC_INTERNATIONAL_WORKSHOPS = WORKSHOPS.filter(
  (w) => !w.hidden && !!w.international,
);

/** Tutte le masterclass che l'admin può attivare/disattivare dalla UI. */
export const ADMIN_TOGGLEABLE_WORKSHOPS = WORKSHOPS.filter(
  (w) => w.adminToggleable,
);

/** Visibilità effettiva di un workshop dato l'override admin. */
function isWorkshopVisible(
  w: Workshop,
  visibility: MasterclassVisibilityMap,
): boolean {
  if (!w.adminToggleable) return !w.hidden; // not toggleable: use static
  return visibility[w.slug] ?? !w.hidden; // toggleable: DB value or static default
}

/**
 * Masterclass Pro pubbliche con visibilità admin-configurabile.
 * NB: esclude le International — è la lista usata anche dalla selezione bundle
 * (PRO/ELITE), che non deve mai includere le Masterclass International.
 * Per le International usare `resolvePublicInternationalWorkshops`.
 */
export function resolvePublicWorkshops(
  visibility: MasterclassVisibilityMap,
): Workshop[] {
  return WORKSHOPS.filter(
    (w) => !w.international && isWorkshopVisible(w, visibility),
  );
}

/** Masterclass International pubbliche con visibilità admin-configurabile. */
export function resolvePublicInternationalWorkshops(
  visibility: MasterclassVisibilityMap,
): Workshop[] {
  return WORKSHOPS.filter(
    (w) => !!w.international && isWorkshopVisible(w, visibility),
  );
}

export function getWorkshopBySlug(slug: string): Workshop | undefined {
  return WORKSHOPS.find((w) => w.slug === slug);
}
