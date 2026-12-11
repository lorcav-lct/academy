import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { CERTIFICATIONS } from "@/lib/constants/certifications";
import {
  CtaBand,
  FaqList,
  PageHeader,
  Section,
} from "@/components/v27/page-blocks";
import { Reveal } from "@/components/v27/reveal";
import {
  ButtonLink,
  CONTAINER,
  display,
  ICON,
  Mark,
  SectionHead,
} from "@/components/v27/ui";
import {
  CertDetail,
  CertSummaryCard,
  IssuerCard,
  PackMatrix,
} from "@/components/v27/certificazioni/blocks";
import { CERT_FAQS, CERT_PAGE } from "@/components/v27/certificazioni/content";

export const metadata: Metadata = {
  title: "Le Certificazioni — CSEN · NSCA · FIPE",
  description:
    "Le 3 certificazioni della Lacertosus Academy: diploma Functional Strength Master Trainer rilasciato da CSEN, 2.0 CEU NSCA di valore internazionale e certificazione Personal Trainer FIPE. Riconoscimenti spendibili in Italia e all'estero.",
  keywords: [
    "certificazione personal trainer",
    "diploma CSEN istruttore",
    "NSCA CEU Italia",
    "FIPE Personal Trainer",
    "Functional Strength Master Trainer",
    "certificazione fitness riconosciuta",
  ],
};

export default function CertificazioniPage() {
  return (
    <div data-design="v27" className="text-v27-ink">
      <div className={`${CONTAINER} pb-24`}>
        <PageHeader
          eyebrow={CERT_PAGE.eyebrow}
          title={
            <>
              Tre titoli. <Mark>Una professione</Mark> riconosciuta.
            </>
          }
          lead={CERT_PAGE.lead}
          actions={
            <>
              <ButtonLink href="#pack-matrix" variant="ink">
                Cosa ottieni per pack
              </ButtonLink>
              <ButtonLink href="/pack" variant="white">
                Scegli il tuo pack
              </ButtonLink>
            </>
          }
          facts={[
            { value: "3", unit: "Enti certificatori" },
            { value: "9", unit: "Mesi di percorso" },
            { value: "2.0", unit: "CEU NSCA internazionali" },
            { value: "100%", unit: "Formazione in presenza" },
          ]}
        />

        <Reveal className="mt-14">
          <ul className="grid gap-4 lg:grid-cols-3">
            {CERTIFICATIONS.map((c) => (
              <li key={c.id}>
                <CertSummaryCard cert={c} />
              </li>
            ))}
          </ul>
        </Reveal>

        <Section id="pack-matrix" labelledBy="matrix-t">
          <Reveal>
            <SectionHead
              id="matrix-t"
              title={
                <>
                  Cosa ottieni in <Mark>ciascun pack.</Mark>
                </>
              }
              aside={CERT_PAGE.matrixText}
            />
          </Reveal>
          <Reveal>
            <PackMatrix certs={CERTIFICATIONS} />
          </Reveal>
          <div className="mt-6 flex justify-end">
            <ButtonLink href="/pack" variant="white">
              Confronta i pack <ArrowRight {...ICON} />
            </ButtonLink>
          </div>
        </Section>

        <Section className="grid gap-6">
          {CERTIFICATIONS.map((c, i) => (
            <Reveal key={c.id}>
              <CertDetail cert={c} index={i} />
            </Reveal>
          ))}
        </Section>

        <Section id="enti" labelledBy="enti-t">
          <Reveal>
            <SectionHead
              id="enti-t"
              title="Chi rilascia le certificazioni."
              aside={CERT_PAGE.issuersText}
            />
          </Reveal>
          <Reveal>
            <ul className="grid gap-4 md:grid-cols-3">
              {CERTIFICATIONS.map((c) => (
                <li key={c.id}>
                  <IssuerCard cert={c} />
                </li>
              ))}
            </ul>
          </Reveal>
        </Section>

        <Section id="faq" labelledBy="faq-t">
          <div className="grid gap-8 lg:grid-cols-[1fr_1.5fr] lg:gap-14">
            <Reveal>
              <h2
                id="faq-t"
                className={display("text-[clamp(34px,4.2vw,56px)]")}
              >
                Tutto sulle <Mark>certificazioni.</Mark>
              </h2>
            </Reveal>
            <Reveal>
              <FaqList items={CERT_FAQS} />
            </Reveal>
          </div>
        </Section>

        <CtaBand
          title="Pronto a costruire un profilo davvero certificato?"
          text={CERT_PAGE.ctaText}
        >
          <ButtonLink href="/pack" variant="orange">
            Scegli il tuo pack <ArrowRight {...ICON} />
          </ButtonLink>
          <ButtonLink href="/percorso" variant="ghost">
            Esplora il percorso
          </ButtonLink>
        </CtaBand>
      </div>
    </div>
  );
}
