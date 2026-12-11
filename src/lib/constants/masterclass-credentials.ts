/** Short sales credentials per masterclass, used by the bundle pickers. */
export type Cred = { domain: string; pitch: string; featured?: boolean };

export const CREDENTIALS: Record<string, Cred> = {
  "master-functional-bulgarian": {
    domain: "Functional × Bulgarian",
    pitch: "Metodo bulgaro × Macebell e Clubbell.",
    featured: true,
  },
  "master-strength": {
    domain: "Strength Avanzato",
    pitch: "Andrea Quarto — Nazionale Para Powerlifting & Marina Militare.",
  },
  "master-calcio": {
    domain: "Performance Calcio",
    pitch: "Luca Collino — Sport Therapist Juventus FC.",
    featured: true,
  },
  "master-volley": {
    domain: "S&C Pallavolo",
    pitch:
      "Oscar Berti + Giuseppe Ferruccio — S&C Modena Volley e Nazionale Italiana, GF4 Sport Academy.",
    featured: true,
  },
  "master-tennis": {
    domain: "Performance Tennis",
    pitch:
      "Dragoljub Kladarin + Leandro Mosconi — preparatori atletici di Davidovich Fokina e Medvedev.",
  },
  "master-running": {
    domain: "Triathlon & Endurance",
    pitch: "Ivan Pelizzari — Tecnico Nazionale Triathlon F.I.T.R.I.",
  },
  "master-nuoto": {
    domain: "S&C Nuoto",
    pitch: "Marco Magnani + Riccardo Aimini — S&C Federazione Italiana Nuoto.",
    featured: true,
  },
  "master-rugby": {
    domain: "S&C Rugby",
    pitch: "Faculty in finalizzazione.",
  },
};
