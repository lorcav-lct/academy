/**
 * Home-only copy for the 2027 redesign (verbatim from the approved mockup
 * design/home-2027/content.js). Products, prices, teachers, certifications and
 * blocks come from src/lib/constants — never duplicate them here.
 */
import {
  cohortName,
  EDITION,
  enrollmentLabel,
} from "@/lib/constants/edition";
import { getProductBySlug } from "@/lib/constants/packs";

/** "€3.900" — compact euro format used in marketing copy. */
export function euro(cents: number): string {
  // it-IT skips the thousands dot on 4-digit numbers, so group manually.
  const units = Math.round(cents / 100).toString();
  return `€${units.replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
}

const price = (slug: string) => euro(getProductBySlug(slug)?.priceCents ?? 0);

/** Marketing count used across site copy (packs.ts says "tra le 8 disponibili"). */
export const MASTERCLASS_COUNT = 8;

export const HERO = {
  meta: `${enrollmentLabel(EDITION)} · Inizio ${EDITION.startMonth}`,
  titleA: "Non formiamo",
  titleB: "istruttori.",
  /** Academy mission: the hero's main supporting statement. */
  mission: "Formiamo professionisti completi e imprenditori del fitness.",
  facts: "9 mesi di formazione progressiva, 100% in presenza.",
  ctaPrimary: "Scopri i Pack",
  photoAlt:
    "La sala allenamento della Lacertosus Academy con l'insegna illuminata",
};

/** Hero shortcut cards (bottom-right of the photo, SurfGlide-style). */
export const HERO_CARDS = {
  path: { label: "Il Percorso", sub: "9 mesi · 3 blocchi", href: "/percorso" },
  masterclass: {
    label: "Masterclass",
    sub: `${MASTERCLASS_COUNT} specialistiche`,
    href: "/masterclass",
  },
};

/** Strong band right under the hero: sign up or log in to the site. */
export const ACCOUNT = {
  tag: "Area personale",
  titleA: "Entra nella tua",
  titleB: "Academy.",
  text: "Crea il tuo account per acquistare pack e masterclass, ritrovare i biglietti e completare il saldo della caparra.",
  perks: [
    { key: "buy", label: "Pack e masterclass", sub: "Acquisti e ordini in un unico posto" },
    { key: "qr", label: "Biglietti con QR", sub: "L'ingresso a ogni lezione, sempre in tasca" },
    { key: "deposit", label: "Saldo della caparra", sub: "Completi il pagamento quando vuoi" },
  ],
  register: { label: "Crea il tuo account", href: "/auth/register" },
  login: { label: "Accedi", href: "/auth/login" },
  area: { label: "Vai all'area personale", href: "/account" },
} as const;

export const SECTOR = {
  label: "Il Settore",
  titleA: "Pieno di corsi.",
  titleB: "Non di professionisti.",
  problemsLabel: "Problemi comuni reali",
  problems: [
    "Corsi online senza pratica reale",
    "Certificazioni non riconosciute dal settore",
    "Formazione tecnica — zero visione business",
    "Docenti senza esperienza concreta di campo",
    "Nessuna rete professionale dopo il corso",
  ],
  answerLabel: "La Risposta",
  answerA: "Un percorso unico di 9 mesi pluricertificato che unisce",
  answerB: "tecnica, pratica, business e network.",
  video: "Guarda la presentazione",
};

export const CERTS = {
  title: "Le 3 certificazioni",
  pill: "Nazionali · Internazionali",
  cta: { label: "Approfondisci le certificazioni", href: "/certificazioni" },
};

/** Perks valid for any edition (no "first edition / founders" claims). */
export const COHORT_PERKS = [
  {
    label: "L'Ecosistema",
    title: "Chi ti circonda conta",
    sub: "Network selezionato",
    text: "Sarai affiancato da persone selezionate con i tuoi stessi standard. Le connessioni che costruirai durante il percorso valgono quanto il percorso stesso.",
  },
  {
    label: "Accesso",
    title: "Posti limitati, test d'ingresso",
    sub: `${EDITION.seats} posti per edizione`,
    text: "L'accesso è a numero chiuso e prevede un test d'ingresso: serve a costruire un gruppo omogeneo che massimizzi apprendimento e interazione.",
  },
  {
    label: "Dopo il Percorso",
    title: "3 Certificazioni Riconosciute",
    sub: "Spendibili in Italia e all'estero",
    text: "Esci con il Diploma Functional Strength Master Trainer rilasciato da CSEN, 2.0 CEU NSCA di valore internazionale e — per i pack PRO ed ELITE — il Personal Trainer FIPE. Tre titoli che aprono porte concrete: palestre, centri sportivi, training hub, strutture federali in Italia e all'estero.",
  },
];

/** Short home mention of the edition on sale — the detail lives on its landing. */
export const COHORT_BANNER = {
  title: `${cohortName(EDITION)} · Edizione ${EDITION.label}`,
  text: `Si parte a ${EDITION.startMonth}. ${EDITION.seats} posti, accesso con test d'ingresso.`,
  cta: `Scopri la ${cohortName(EDITION)}`,
};

export const TEACHERS_COPY = {
  titleA: "professionisti.",
  titleB: "Zero compromessi.",
  cta: "Tutti i docenti",
};

/** Per-pack marketing copy keyed by bundle slug (prices/names from packs.ts). */
export const PACK_COPY: Record<
  string,
  {
    weekend: number;
    badge?: string;
    tagline: string;
    audience: string;
    includes: string[];
    img: string;
  }
> = {
  start: {
    weekend: 6,
    tagline:
      "Accedi al metodo Lacertosus nella sua forma più pura. Tre blocchi formativi guidati dai migliori docenti del settore.",
    audience: "Per chi vuole entrare nell'Academy.",
    includes: ["Functional Strength Master Trainer", "+ 2.0 CEU NSCA"],
    img: "/prodotto-academy-start.jpg",
  },
  pro: {
    weekend: 9,
    tagline:
      "Il percorso completo + la certificazione FIPE riconosciuta a livello nazionale e internazionale.",
    audience: "Per chi vuole costruire una carriera riconosciuta.",
    includes: [
      "2 Masterclass a scelta",
      "Functional Strength Master Trainer",
      "+ 2.0 CEU NSCA",
      "Personal Trainer FIPE",
    ],
    img: "/prodotto-academy-pro.jpg",
  },
  elite: {
    weekend: 9,
    badge: "VIP Experience",
    tagline:
      "Vivi i 6 weekend di formazione da insider. Vitto e alloggio inclusi, niente di operativo a cui pensare.",
    audience: "Per chi sceglie di concentrarsi solo sulla formazione.",
    includes: [
      "Vitto & Alloggio inclusi",
      "2 Masterclass a scelta",
      "Functional Strength Master Trainer",
      "+ 2.0 CEU NSCA",
      "Personal Trainer FIPE",
      "Accesso prioritario alla community",
    ],
    img: "/prodotto-academy-elite.jpg",
  },
};

export const PACKS_COPY = {
  titleA: "Costruisci il tuo",
  titleB: "percorso.",
  intro:
    "Tre livelli di accesso allo stesso percorso d'eccellenza. Clicca su un pack per scoprire tutti i dettagli.",
};

export const PATH = {
  label: "I 3 Blocchi Formativi",
  title: "Il Percorso.",
  intro:
    "9 mesi di formazione progressiva. Tre blocchi che si costruiscono l'uno sull'altro.",
  stats: [
    { value: "9", unit: "mesi" },
    { value: "11", unit: "weekend" },
    { value: String(EDITION.seats), unit: "posti" },
  ],
  taglines: {
    function: "Le Fondamenta",
    strength: "La Forza",
    science: "La Vittoria",
  } as Record<string, string>,
  cta: "Scopri il programma",
};

export const FAQ = {
  titleA: "Hai ancora",
  titleB: "domande?",
  intro:
    "Ecco le risposte alle domande più comuni. Per tutto il resto, contattaci direttamente.",
  email: "academy@lacertosus.com",
  list: [
    {
      q: "Per chi è pensato il percorso?",
      a: "Per personal trainer, preparatori atletici e appassionati che vogliono costruire competenze tecniche solide e un'identità professionale credibile. Non sono richiesti titoli pregressi: il percorso parte dalle fondamenta (FUNCTION) e arriva alla strategia di business (SCIENCE).",
    },
    {
      q: "Cosa include esattamente il percorso?",
      a: "9 mesi di formazione in presenza, articolati in 3 blocchi — FUNCTION, STRENGTH, SCIENCE — per un totale di 11 weekend formativi. Posti limitati a 30 partecipanti per garantire qualità didattica e rapporto diretto con i docenti.",
    },
    {
      q: "Qual è la differenza tra START, PRO ed ELITE?",
      a: `START (${price("start")}) include i 3 blocchi, l'attestazione Functional Strength Master Trainer (diploma CSEN) e il riconoscimento NSCA con 2.0 CEU internazionali. PRO (${price("pro")}) aggiunge la certificazione Personal Trainer FIPE e 2 masterclass a scelta tra le 8 disponibili. ELITE (${price("elite")}) è l'esperienza completa con vitto e alloggio inclusi per tutta la durata.`,
    },
    {
      q: "Quali certificazioni ottengo al termine del percorso?",
      a: "In tutti i pack ricevi due riconoscimenti: il diploma Functional Strength Master Trainer rilasciato da CSEN (con Tesserino tecnico e iscrizione all'albo nazionale degli istruttori sportivi) e i 2.0 CEU NSCA — Lacertosus Academy è ufficialmente NSCA CEU Provider. Nei pack PRO ed ELITE si aggiunge la certificazione Personal Trainer FIPE, rilasciata dalla Federazione Italiana Pesistica.",
    },
    {
      q: "Cosa significa che Lacertosus è NSCA CEU Provider?",
      a: "Significa che la NSCA — National Strength and Conditioning Association, una delle organizzazioni internazionali più autorevoli nello Strength & Conditioning — riconosce ufficialmente il percorso Academy. Completando i 9 mesi ottieni 2.0 CEU (Continuing Education Units) validi per il mantenimento delle certificazioni NSCA, l'aggiornamento professionale continuo e la spendibilità internazionale del tuo profilo. È incluso in tutti i pack, senza costi aggiuntivi.",
    },
    {
      q: "Cosa attesta il diploma CSEN Functional Strength Master Trainer?",
      a: "Attesta competenze pratiche e teoriche avanzate in Functional Training, Strength & Conditioning, valutazione del movimento e gestione del cliente. Include Diploma da Istruttore, Tesserino tecnico e iscrizione nell'albo nazionale CSEN degli istruttori sportivi riconosciuti. È immediatamente spendibile in palestre, studi e centri fitness su tutto il territorio nazionale.",
    },
    {
      q: "La certificazione FIPE Personal Trainer è riconosciuta?",
      a: "Sì. È rilasciata dalla FIPE (Federazione Italiana Pesistica) ed è spendibile in palestre e strutture sportive sia in Italia sia all'estero. Dà accesso al registro nazionale dei professionisti FIPE, attesta competenze avanzate di programmazione della forza e standard internazionali, ed è il titolo che fa la differenza per ruoli di responsabilità tecnica.",
    },
    {
      q: "Posso acquistare un singolo blocco o una sola masterclass?",
      a: "Sì. Ogni blocco (FUNCTION, STRENGTH, SCIENCE) è acquistabile separatamente, così come ciascuna delle 8 masterclass specialistiche (Functional & Bulgarian, Strength, Calcio, Pallavolo, Tennis, Rugby, Triathlon, Nuoto). Le certificazioni complete (CSEN, NSCA, FIPE) sono però vincolate al percorso integrale: NSCA e Master Trainer richiedono i 3 blocchi, FIPE è inclusa nei bundle PRO ed ELITE.",
    },
    {
      q: "C'è un test d'ingresso per accedere all'Academy?",
      a: "Sì, l'accesso è a numero chiuso e prevede un test d'ingresso che valuta il livello tecnico e teorico, le competenze pregresse e l'idoneità rispetto alle esigenze del percorso. Serve a garantire la sostenibilità del percorso per ciascun partecipante e a costruire un gruppo omogeneo che massimizzi apprendimento e interazione.",
    },
    {
      q: "Dove si svolge il percorso?",
      a: "In presenza, in strutture selezionate sul territorio italiano. Le location esatte di ogni weekend vengono comunicate agli iscritti con anticipo, in modo da permettere di organizzare viaggio e alloggio (incluso nel pack ELITE).",
    },
    {
      q: "Cosa succede se non posso partecipare a un weekend?",
      a: "La presenza è fondamentale per la qualità del percorso e per l'accesso alla certificazione. In caso di assenza documentata per cause straordinarie valutiamo individualmente la possibilità di recupero nelle edizioni successive.",
    },
    {
      q: "Posso aprire un Training Hub Lacertosus dopo il percorso?",
      a: "Sì, è una delle opportunità riservate ai professionisti certificati che completano il percorso. Apre con un colloquio dedicato e un accordo con il team Lacertosus per allineare standard qualitativi e identità del brand.",
    },
  ],
};
