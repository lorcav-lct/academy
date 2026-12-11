/**
 * Checkout logic moved verbatim from checkout-content.tsx (v27 redesign):
 * server error mapping and manual promo maths.
 */
/* ──────────────────────────────────────────────────────────────
   Error handling — typed error + server error mapper
─────────────────────────────────────────────────────────────── */
export type CheckoutErrorKind =
  | "network"
  | "auth"
  | "validation"
  | "unavailable"
  | "server"
  | "unknown";

export interface CheckoutError {
  kind: CheckoutErrorKind;
  title: string;
  message: string;
  hint: string;
  /** Se true, il banner mostra un countdown e ricarica la pagina automaticamente. */
  autoReload: boolean;
}

export function mapCheckoutError(
  serverMessage: string | null | undefined,
  status: number,
  detail?: string | null,
): CheckoutError {
  // Detail from server (staging/dev only): mostra il vero errore Stripe/DB
  // come hint per diagnosi rapida.
  const detailHint = detail ? ` Dettaglio tecnico: ${detail}` : "";
  // Connessione assente / fetch fallito
  if (status === 0) {
    return {
      kind: "network",
      title: "Connessione interrotta",
      message:
        "Non riusciamo a raggiungere i nostri server. Verifica la connessione internet e riprova.",
      hint: "Se la rete è stabile, prova a ricaricare la pagina.",
      autoReload: true,
    };
  }

  const msg = (serverMessage || "").toLowerCase();

  if (status === 401 || msg.includes("non autenticato")) {
    return {
      kind: "auth",
      title: "Sessione scaduta",
      message:
        "La tua sessione è scaduta. Per completare l'acquisto effettua di nuovo il login.",
      hint: "Ti reindirizzeremo automaticamente al login fra pochi secondi.",
      autoReload: true,
    };
  }

  if (msg.includes("non disponibile") || msg.includes("modalità")) {
    return {
      kind: "unavailable",
      title: "Prodotto non acquistabile",
      message:
        "Questo prodotto non è disponibile per l'acquisto in questo momento.",
      hint: "Se pensi sia un errore contattaci a academy@lacertosus.com.",
      autoReload: false,
    };
  }

  if (
    msg.includes("masterclass") ||
    msg.includes("selezione") ||
    msg.includes("non valido") ||
    msg.includes("non valida")
  ) {
    return {
      kind: "validation",
      title: "Selezione incompleta",
      message:
        serverMessage ||
        "Alcuni dati dell'ordine non sono validi. Verifica le scelte e riprova.",
      hint: "Torna indietro per modificare la selezione.",
      autoReload: false,
    };
  }

  if (msg.includes("creazione") || status >= 500) {
    return {
      kind: "server",
      title: "Errore del server",
      message:
        "Qualcosa è andato storto durante la creazione del tuo ordine. Nessun addebito è stato effettuato.",
      hint:
        "La pagina si aggiornerà automaticamente per riprovare." + detailHint,
      autoReload: true,
    };
  }

  return {
    kind: "unknown",
    title: "Errore imprevisto",
    message:
      serverMessage ||
      "Si è verificato un errore inatteso durante il checkout.",
    hint: "Se persiste contattaci a academy@lacertosus.com." + detailHint,
    autoReload: true,
  };
}

/* ──────────────────────────────────────────────────────────────
   Promo type
─────────────────────────────────────────────────────────────── */
export type AppliedPromo = {
  id: string;
  code: string;
  label: string;
  percentOff: number | null;
  amountOffCents: number | null;
};

export function computeDiscountCents(
  gross: number,
  promo: AppliedPromo | null,
): number {
  if (!promo || gross <= 0) return 0;
  if (promo.percentOff != null) {
    return Math.round((gross * promo.percentOff) / 100);
  }
  if (promo.amountOffCents != null) {
    return Math.min(gross, promo.amountOffCents);
  }
  return 0;
}

export type PaymentPlan = "full" | "deposit";
