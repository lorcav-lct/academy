import type { Metadata } from "next";
import { LegalLayout } from "@/components/v27/legal-layout";
import { CookiePreferencesLink } from "@/components/layout/cookie-preferences-link";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description:
    "Informativa estesa sull'uso dei cookie tecnici e di analisi su Lacertosus Academy.",
  robots: { index: false, follow: true },
};

const LAST_UPDATED = "11 maggio 2026";
const TOC = [
  { id: "s1", label: "Cosa sono i cookie" },
  { id: "s2", label: "Cookie utilizzati su questo sito" },
  { id: "s3", label: "Cookie di terze parti" },
  { id: "s4", label: "Come gestire le preferenze" },
  { id: "s5", label: "Contatti" },
];

const CONTACT_EMAIL = "academy@lacertosus.com";

export default function CookiePolicyPage() {
  return (
    <LegalLayout
      eyebrow="Informativa Cookie"
      title="Cookie Policy"
      updated={LAST_UPDATED}
      toc={TOC}
    >
      <section id="s1">
        <h2>1. Cosa sono i cookie</h2>
        <p>
          I cookie sono piccoli file di testo che i siti visitati salvano sul
          tuo dispositivo per memorizzare informazioni utili al funzionamento
          del sito o all&apos;analisi del traffico.
        </p>
      </section>

      <section id="s2">
        <h2>2. Cookie utilizzati su questo sito</h2>

        <h3>Cookie strettamente necessari</h3>
        <p>
          Indispensabili per il corretto funzionamento del sito. Senza questi
          cookie alcune funzionalità (autenticazione, carrello, checkout,
          preferenze tema) non sarebbero disponibili. Non richiedono consenso.
        </p>
        <ul>
          <li>
            <strong>Supabase Auth</strong>: sessione utente (<code>sb-*</code>).
          </li>
          <li>
            <strong>Stripe</strong>: gestione sicura del checkout (
            <code>__stripe_*</code>).
          </li>
          <li>
            <strong>cc_cookie</strong>: memorizza le tue preferenze sui cookie.
          </li>
          <li>
            <strong>Tema</strong>: ricorda la modalità chiaro/scuro selezionata.
          </li>
        </ul>

        <h3>Cookie di analisi</h3>
        <p>
          Utilizzati per raccogliere in forma aggregata e anonima dati su come
          gli utenti navigano il sito. Vengono attivati solo previo tuo consenso
          esplicito.
        </p>
        <p>
          Al momento il sito non installa cookie di analisi finché non lo farai
          diventare necessario tramite gli strumenti previsti (PostHog o
          equivalenti). Qualora venissero attivati, comparirebbe il relativo
          dettaglio in questa sezione.
        </p>
      </section>

      <section id="s3">
        <h2>3. Cookie di terze parti</h2>
        <p>
          Alcune funzionalità (es. pagamenti tramite Stripe, video Vimeo
          embeddati) possono impostare cookie tecnici di terze parti necessari
          al loro funzionamento. Per maggiori informazioni consulta le
          rispettive privacy policy:
        </p>
        <ul>
          <li>
            <a
              href="https://stripe.com/it/privacy"
              target="_blank"
              rel="noopener noreferrer"
            >
              Stripe — Privacy Policy
            </a>
          </li>
          <li>
            <a
              href="https://vimeo.com/privacy"
              target="_blank"
              rel="noopener noreferrer"
            >
              Vimeo — Privacy Policy
            </a>
          </li>
          <li>
            <a
              href="https://supabase.com/privacy"
              target="_blank"
              rel="noopener noreferrer"
            >
              Supabase — Privacy Policy
            </a>
          </li>
        </ul>
      </section>

      <section id="s4">
        <h2>4. Come gestire le preferenze</h2>
        <p>
          Puoi modificare in qualsiasi momento le tue preferenze tramite il link{" "}
          <CookiePreferencesLink className="font-semibold text-v27-orange-ink underline underline-offset-2">
            Preferenze cookie
          </CookiePreferencesLink>{" "}
          presente in fondo a ogni pagina, o disattivare i cookie direttamente
          dalle impostazioni del browser.
        </p>
        <p>
          Disabilitando i cookie strettamente necessari alcune funzionalità del
          sito potrebbero non funzionare correttamente.
        </p>
      </section>

      <section id="s5">
        <h2>5. Contatti</h2>
        <p>
          Per qualsiasi domanda relativa a questa Cookie Policy puoi scriverci a{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
      </section>
    </LegalLayout>
  );
}
