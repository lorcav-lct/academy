/**
 * Pack-page copy (overview + /pack/[slug]). Reused verbatim from the legacy
 * pack modal/cards (pack-comparison.tsx MODAL_COPY / CARD_COPY); stale facts
 * there (hard-coded edition, "9 sessioni", launch-discount dates) are derived
 * from constants instead. Prices and inclusions come from packs.ts.
 */
import { MASTERCLASS_COUNT } from "../home/content";

export interface PackDetailCopy {
  headline: string;
  promise: string;
  guarantees: { label: string; sub: string }[];
  /** Credentials / tier perks with an explanatory line. */
  extras: { text: string; sub: string }[];
  /** Premium perks shown as ink cards (Elite stay, masterclass choice). */
  highlights?: { text: string; sub: string; icon: "bed" | "masterclass" }[];
}

const MASTER_TRAINER = {
  text: "Functional Strength Master Trainer",
  sub: "Diploma rilasciato da CSEN — riconoscimento nazionale",
};
const NSCA = {
  text: "+ 2.0 CEU NSCA",
  sub: "Riconoscimento internazionale — Lacertosus è NSCA CEU Provider",
};
const FIPE = {
  text: "Personal Trainer FIPE",
  sub: "Certificazione FIPE — riconoscimento nazionale e internazionale",
};
const MASTERCLASS_PICK = {
  icon: "masterclass" as const,
  text: "2 Masterclass a scelta",
  sub: "Sessioni esclusive con specialisti di caratura internazionale. Selezioni i percorsi affini al tuo profilo durante l'iscrizione.",
};

export const PACK_DETAIL: Record<string, PackDetailCopy> = {
  start: {
    headline: "Costruisci le fondamenta di un vero professionista del fitness.",
    promise:
      "9 mesi di formazione in presenza con i migliori docenti italiani. Tre blocchi progressivi, niente extra. Il percorso essenziale che funziona.",
    guarantees: [
      { label: "100% in presenza", sub: "Zero DAD, zero scuse" },
      { label: "33+ docenti", sub: "Tutti professionisti attivi" },
      { label: "Materiale a vita", sub: "Slide, registrazioni, schede" },
    ],
    extras: [
      MASTER_TRAINER,
      {
        ...NSCA,
        sub: "Riconoscimento internazionale incluso — Lacertosus è NSCA CEU Provider",
      },
    ],
  },
  pro: {
    headline:
      "La certificazione FIPE che fa la differenza nel mercato professionale.",
    promise: `Tutto il percorso + la certificazione ufficiale Personal Trainer FIPE (riconosciuta a livello nazionale e internazionale) + 2 Masterclass a scelta tra ${MASTERCLASS_COUNT} sessioni esclusive. Il pack scelto da chi punta in alto.`,
    guarantees: [
      {
        label: "Personal Trainer FIPE",
        sub: "Riconoscimento nazionale e internazionale",
      },
      { label: "Master Trainer", sub: "Certificazione nazionale Lacertosus" },
      {
        label: "2 Masterclass",
        sub: `A scelta su ${MASTERCLASS_COUNT} sessioni esclusive`,
      },
    ],
    extras: [MASTER_TRAINER, NSCA, FIPE],
    highlights: [MASTERCLASS_PICK],
  },
  elite: {
    headline:
      "L'esperienza più completa. Senza distrazioni operative, da insider.",
    promise:
      "Tutto del pack PRO + vitto e alloggio inclusi per i 6 weekend formativi. Accesso prioritario alla community e agli eventi riservati. Vivi il percorso a 360°.",
    guarantees: [
      { label: "Vitto & Alloggio", sub: "Inclusi per tutti i 6 weekend" },
      {
        label: "Personal Trainer FIPE",
        sub: "Riconoscimento nazionale e internazionale",
      },
      { label: "Accesso prioritario", sub: "Eventi riservati e network" },
    ],
    extras: [
      MASTER_TRAINER,
      NSCA,
      FIPE,
      {
        text: "Accesso prioritario alla community",
        sub: "Eventi riservati e network esclusivo",
      },
    ],
    highlights: [
      {
        icon: "bed",
        text: "Vitto & Alloggio inclusi",
        sub: "Struttura premium e ristorazione curata per tutti i 6 weekend formativi.",
      },
      MASTERCLASS_PICK,
    ],
  },
};

export const PACKS_PAGE = {
  lead: "Tre livelli di accesso allo stesso percorso d'eccellenza. Tutti includono il diploma Functional Strength Master Trainer (CSEN) e 2.0 CEU NSCA. Pro ed Elite aggiungono la certificazione Personal Trainer FIPE.",
  closedTitle: "Iscrizioni completate.",
  closedText:
    "I posti per questa edizione sono esauriti e le iscrizioni sono ufficialmente chiuse. Scrivici per essere tra i primi a essere avvisato all'apertura della prossima edizione.",
  closedCta: "Entra in lista d'attesa",
  waitlistHref:
    "mailto:academy@lacertosus.com?subject=Lista%20attesa%20prossima%20edizione",
  masterclassIntro:
    "Sessioni intensive in presenza con specialisti di caratura internazionale, aperte a tutti.",
};
