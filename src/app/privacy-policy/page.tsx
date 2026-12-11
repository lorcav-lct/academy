import type { Metadata } from "next";
import { LegalLayout } from "@/components/v27/legal-layout";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Informativa sul trattamento dei dati personali ai sensi del Regolamento UE 2016/679 (GDPR).",
  robots: { index: false, follow: true },
};

const LAST_UPDATED = "11 maggio 2026";
const TOC = [
  { id: "s1", label: "Titolare del trattamento" },
  { id: "s2", label: "Tipologie di dati raccolti" },
  { id: "s3", label: "Finalità e basi giuridiche" },
  { id: "s4", label: "Destinatari dei dati" },
  { id: "s5", label: "Conservazione dei dati" },
  { id: "s6", label: "Diritti dell'interessato" },
  { id: "s7", label: "Cookie" },
  { id: "s8", label: "Modifiche all'informativa" },
];

const CONTACT_EMAIL = "academy@lacertosus.com";

export default function PrivacyPolicyPage() {
  return (
    <LegalLayout
      eyebrow="Informativa Privacy"
      title="Privacy Policy"
      updated={LAST_UPDATED}
      toc={TOC}
    >
      <section id="s1">
        <h2>1. Titolare del trattamento</h2>
        <p>
          Il titolare del trattamento dei dati personali è{" "}
          <strong>Lacertosus</strong>. Per qualsiasi richiesta relativa alla
          presente informativa puoi contattarci all&apos;indirizzo{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
      </section>

      <section id="s2">
        <h2>2. Tipologie di dati raccolti</h2>
        <ul>
          <li>
            <strong>Dati di registrazione e account</strong>: nome, cognome,
            email, password (cifrata), eventuali dati anagrafici forniti.
          </li>
          <li>
            <strong>Dati di acquisto</strong>: dettagli ordine, importo, metodo
            di pagamento (gestito da Stripe — non conserviamo informazioni della
            carta).
          </li>
          <li>
            <strong>Dati di navigazione</strong>: indirizzo IP, browser, pagine
            visitate, raccolti in forma aggregata.
          </li>
          <li>
            <strong>Comunicazioni</strong>: contenuto di messaggi inviati
            tramite form, email o chat WhatsApp.
          </li>
        </ul>
      </section>

      <section id="s3">
        <h2>3. Finalità e basi giuridiche</h2>
        <ul>
          <li>
            <strong>Erogazione del servizio</strong> (corsi, masterclass,
            ticket, area utente) — base giuridica: esecuzione del contratto.
          </li>
          <li>
            <strong>Adempimenti fiscali e contabili</strong> — base giuridica:
            obbligo di legge.
          </li>
          <li>
            <strong>Comunicazioni di servizio</strong> (conferme, aggiornamenti
            corsi) — base giuridica: esecuzione del contratto.
          </li>
          <li>
            <strong>Analisi statistiche aggregate</strong> per migliorare il
            sito — base giuridica: consenso (revocabile dalle preferenze
            cookie).
          </li>
        </ul>
      </section>

      <section id="s4">
        <h2>4. Destinatari dei dati</h2>
        <p>
          I dati possono essere trasferiti a fornitori che agiscono come
          responsabili del trattamento per nostro conto:
        </p>
        <ul>
          <li>
            <strong>Supabase</strong> (hosting database e autenticazione) —
            server UE.
          </li>
          <li>
            <strong>Stripe</strong> (gestione pagamenti) — trasferimenti
            extra-UE coperti da clausole contrattuali standard.
          </li>
          <li>
            <strong>Resend</strong> (invio email transazionali).
          </li>
          <li>
            <strong>Vercel</strong> (hosting applicazione).
          </li>
          <li>
            <strong>Make.com</strong> (automazioni interne).
          </li>
        </ul>
        <p>
          Nessun dato viene venduto o ceduto a terzi per finalità di marketing.
        </p>
      </section>

      <section id="s5">
        <h2>5. Conservazione dei dati</h2>
        <p>
          I dati di account e ordine sono conservati per il tempo necessario
          all&apos;erogazione del servizio e per gli adempimenti fiscali
          previsti dalla legge (10 anni per documenti contabili). I dati di
          navigazione vengono conservati fino a 14 mesi in forma aggregata.
        </p>
      </section>

      <section id="s6">
        <h2>6. Diritti dell&apos;interessato</h2>
        <p>Ai sensi degli articoli 15-22 del GDPR puoi in qualsiasi momento:</p>
        <ul>
          <li>accedere ai tuoi dati e ottenerne copia;</li>
          <li>chiederne rettifica, aggiornamento o cancellazione;</li>
          <li>limitare od opporti al trattamento;</li>
          <li>revocare il consenso prestato;</li>
          <li>
            proporre reclamo all&apos;Autorità Garante per la Protezione dei
            Dati Personali (
            <a
              href="https://www.garanteprivacy.it"
              target="_blank"
              rel="noopener noreferrer"
            >
              garanteprivacy.it
            </a>
            ).
          </li>
        </ul>
        <p>
          Per esercitare i tuoi diritti scrivi a{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
      </section>

      <section id="s7">
        <h2>7. Cookie</h2>
        <p>
          Il sito utilizza cookie tecnici (necessari) e, previo tuo consenso,
          cookie di analisi. Per il dettaglio consulta la{" "}
          <a href="/cookie-policy">Cookie Policy</a>. Puoi modificare le tue
          preferenze in qualsiasi momento dal link in fondo al sito.
        </p>
      </section>

      <section id="s8">
        <h2>8. Modifiche all&apos;informativa</h2>
        <p>
          Eventuali aggiornamenti saranno pubblicati su questa pagina con la
          relativa data di aggiornamento.
        </p>
      </section>
    </LegalLayout>
  );
}
