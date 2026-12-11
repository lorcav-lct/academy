/** Copy of the v27 masterclass pages (moved from the legacy workshop-grid). */

export const MC_PAGE = {
  eyebrow: "Specializzazioni verticali",
  lead: "Ogni Masterclass è acquistabile separatamente o inclusa nel pacchetto PRO/ELITE (2 a scelta). Verticali nel dominio, intensivi nel formato, applicabili dal lunedì successivo.",
  methodText:
    "In un settore saturo di generalisti, a fare la differenza è chi sviluppa competenze profonde e realmente applicabili in un'area specifica della performance. I Masterclass Lacertosus nascono con questo obiettivo: portare ogni professionista dentro un livello di specializzazione elevato, guidato da chi quel campo lo vive e lo definisce ogni giorno.",
  whoTitle: "Chi trovi nei Masterclass",
  whoText:
    "Lo Sport Therapist della Juventus. L'S&C Coach di Modena Volley e della Nazionale Italiana. Gli S&C Coach della Nazionale di Nuoto. Un preparatore delle Forze Speciali dell'Esercito. Ricercatori universitari tra i più citati al mondo nel loro campo. Non docenti.",
  whoStrong: "Professionisti in attività, ogni giorno, ad alto livello.",
  intlIntro:
    "Masterclass guidate da coach e specialisti internazionali. Un percorso a sé: acquisto singolo, non incluso nei pack. Formazione in presenza con i riferimenti mondiali dello strength & conditioning.",
  contactHref:
    "mailto:academy@lacertosus.com?subject=Informazioni%20masterclass",
} as const;

export const REASONS = [
  {
    number: "01",
    title: "Impara da chi lo fa, non da chi lo racconta.",
    body: "Lo Sport Therapist della Juventus, l'S&C Coach di Modena Volley, un preparatore delle Forze Speciali, i preparatori di nuotatori olimpici e delle Nazionali: portano il campo in aula, condividendo esperienza pratica, protocolli reali e strategie che funzionano davvero.",
  },
  {
    number: "02",
    title: "Quello che i libri non possono insegnare.",
    body: "La differenza tra un coach qualunque e un professionista d'élite sta nei dettagli operativi. Errori reali, protocolli testati sul campo e soluzioni nate dall'esperienza ad alta pressione: tutto ciò che serve per allenare al massimo livello.",
  },
  {
    number: "03",
    title: "Verticale. Intensivo. Trasformativo.",
    body: "Formazione mirata, poche giornate ma totale immersione. Nessun generalismo, nessun rumore di fondo. Un formato che accelera il cambiamento nel modo di pensare, programmare e allenare, portandoti direttamente al livello dei top coach.",
  },
] as const;

export const interestHref = (title: string) =>
  `mailto:academy@lacertosus.com?subject=${encodeURIComponent(`Interesse masterclass: ${title}`)}`;
