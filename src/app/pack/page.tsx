import type { Metadata } from "next";
import { ArrowRight, Mail } from "lucide-react";
import { cohortName } from "@/lib/constants/edition";
import { loadPackOffer } from "@/lib/packs/offer";
import { VideoBlockMux } from "@/components/shared/video-block-mux";
import { CtaBand, PageHeader, Section } from "@/components/v27/page-blocks";
import { Reveal } from "@/components/v27/reveal";
import {
  ButtonLink,
  CONTAINER,
  ICON,
  Mark,
  SectionHead,
} from "@/components/v27/ui";
import { MASTERCLASS_COUNT } from "@/components/v27/home/content";
import { PACKS_PAGE } from "@/components/v27/packs/content";
import { EnrolmentNotice } from "@/components/v27/packs/pack-ui";
import {
  CompareTable,
  MasterclassList,
  PackCards,
} from "@/components/v27/packs/overview";

// Deadlines, promos and masterclass visibility change from the admin.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pack & Prezzi",
  description:
    "Scegli il pack che fa per te: Start, Pro o Elite. Tutti includono il diploma Functional Strength Master Trainer (CSEN) e 2.0 CEU NSCA. Pro ed Elite aggiungono la certificazione Personal Trainer FIPE.",
};

const MUX_PLAYBACK_ID = "czjfcHxFBiCTiw8gH9nw8Cx7fU02XPsRIgG6P4j00012cE";
const MUX_POSTER = `https://image.mux.com/${MUX_PLAYBACK_ID}/thumbnail.png?fit_mode=preserve&time=31`;

export default async function PackPage({
  searchParams,
}: {
  searchParams: Promise<{ edizione?: string }>;
}) {
  const offer = await loadPackOffer((await searchParams).edizione);

  return (
    <div data-design="v27" className="text-v27-ink">
      <div className={`${CONTAINER} pb-24`}>
        <PageHeader
          eyebrow={`${cohortName(offer.cohort)} · ${offer.cohort.label}`}
          title={
            <>
              Costruisci il tuo <Mark>percorso.</Mark>
            </>
          }
          lead={PACKS_PAGE.lead}
          actions={
            <>
              <ButtonLink href="#confronto" variant="ink">
                Confronta i pack
              </ButtonLink>
              <ButtonLink href="/percorso" variant="white">
                Il Percorso
              </ButtonLink>
            </>
          }
          facts={[
            { value: "9", unit: "mesi in presenza" },
            { value: String(offer.cohort.seats), unit: "posti per edizione" },
            { value: "3", unit: "certificazioni" },
            {
              value: String(MASTERCLASS_COUNT),
              unit: "masterclass tra cui scegliere",
            },
          ]}
        />

        <div className="mt-10">
          <EnrolmentNotice offer={offer} />
        </div>

        <Reveal className="mt-10">
          <PackCards offer={offer} />
        </Reveal>

        <Section id="confronto" labelledBy="confronto-t">
          <Reveal>
            <SectionHead
              id="confronto-t"
              title={
                <>
                  {/* TODO(copy) */}
                  Confronta <Mark>i pack.</Mark>
                </>
              }
              aside="Stesso percorso, tre livelli di accesso. Tocca un pack per tutti i dettagli e per iscriverti."
            />
          </Reveal>
          <Reveal>
            <CompareTable offer={offer} />
          </Reveal>
        </Section>

        <Section labelledBy="video-t">
          <div className="grid items-center gap-10 lg:grid-cols-[1fr_360px] lg:gap-16">
            <Reveal>
              {/* TODO(copy) */}
              <h2
                id="video-t"
                className="font-grotesk text-[clamp(34px,4.2vw,56px)] font-semibold leading-none tracking-[-0.035em]"
              >
                L&apos;Academy in <Mark>2 minuti.</Mark>
              </h2>
              <p className="mt-5 max-w-[46ch] text-[15px] leading-relaxed text-v27-muted">
                Guarda il video di presentazione: docenti, sede e metodo del
                percorso. Premi 🔊 per attivare l&apos;audio.
              </p>
            </Reveal>
            <Reveal className="mx-auto w-full max-w-[360px] overflow-hidden rounded-v27-card shadow-v27-ring">
              <VideoBlockMux
                playbackId={MUX_PLAYBACK_ID}
                isDark={false}
                poster={MUX_POSTER}
                borderColor="transparent"
              />
            </Reveal>
          </div>
        </Section>

        <Section labelledBy="masterclass-t">
          <MasterclassList workshops={offer.workshops} />
        </Section>

        <CtaBand
          title={
            <>
              {/* TODO(copy) */}
              Non sai quale <Mark>scegliere?</Mark>
            </>
          }
          text="Scrivici o chiamaci: ti aiutiamo a scegliere il pack adatto al tuo livello di partenza."
        >
          <ButtonLink href="mailto:academy@lacertosus.com" variant="orange">
            <Mail {...ICON} /> Scrivici
          </ButtonLink>
          <ButtonLink href="/percorso" variant="ghost">
            Il programma <ArrowRight {...ICON} />
          </ButtonLink>
        </CtaBand>
      </div>
    </div>
  );
}
