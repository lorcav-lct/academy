import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarDays } from "lucide-react";
import { EDITION } from "@/lib/constants/edition";
import { ButtonLink, CONTAINER, ICON, Mark } from "@/components/v27/ui";
import { CtaBand, PageHeader } from "@/components/v27/page-blocks";
import { BlockCards } from "@/components/v27/percorso/blocks";
import { Outcomes, TrainingHub } from "@/components/v27/percorso/outcomes-hub";
import { Certs } from "@/components/v27/home/certs-cohort";
import { Reveal } from "@/components/v27/reveal";
import { PERCORSO_CTA, PERCORSO_HERO } from "@/components/v27/percorso/content";

export const metadata: Metadata = {
  title: "Il Percorso — Diventa Personal Trainer FIPE",
  description:
    "9 mesi di formazione in presenza con 33+ docenti specialisti: Functional Training, Strength & Conditioning, recupero, nutrizione e business del fitness. Certificazione Personal Trainer FIPE inclusa nei pack PRO ed ELITE.",
};

export default function PercorsoPage() {
  return (
    <div data-design="v27" className="text-v27-ink">
      <div className={`${CONTAINER} pb-24`}>
        <PageHeader
          eyebrow={PERCORSO_HERO.eyebrow}
          title={
            <>
              {PERCORSO_HERO.titleA} <Mark>{PERCORSO_HERO.titleB}</Mark>
            </>
          }
          lead={PERCORSO_HERO.lead}
          facts={PERCORSO_HERO.facts}
          actions={
            <>
              <ButtonLink href="/pack" variant="orange">
                Vedi i Pack <ArrowRight {...ICON} />
              </ButtonLink>
              <ButtonLink href="#blocchi" variant="white">
                Esplora i Blocchi
              </ButtonLink>
            </>
          }
        />

        <BlockCards />

        {/* Dates live on the calendar page — one link instead of a timeline. */}
        <Reveal className="mt-5">
          <Link
            href={`/calendario?edizione=${EDITION.number}`}
            className="group flex flex-col gap-4 rounded-v27-card bg-v27-surface p-6 shadow-v27-ring transition hover:shadow-v27-lift sm:flex-row sm:items-center sm:justify-between sm:p-7"
          >
            <span className="flex items-center gap-4">
              <span className="grid size-12 flex-none place-items-center rounded-v27-tile bg-v27-peach text-v27-orange-ink">
                <CalendarDays size={22} strokeWidth={2} aria-hidden />
              </span>
              <span>
                <b className="block font-grotesk text-xl font-semibold">
                  Il calendario completo {EDITION.label}
                </b>
                <span className="text-sm text-v27-muted">
                  {Object.values(EDITION.seasons).join(" → ")}
                </span>
              </span>
            </span>
            <span className="inline-flex items-center gap-2 text-sm font-medium">
              Tutte le date
              <ArrowRight
                size={17}
                strokeWidth={2.25}
                className="transition-transform group-hover:translate-x-1"
              />
            </span>
          </Link>
        </Reveal>

        <Outcomes />
        <Certs />
        <TrainingHub />

        <CtaBand title={PERCORSO_CTA.title} text={PERCORSO_CTA.text}>
          <ButtonLink href="/pack" variant="orange">
            Vedi i Pack <ArrowRight {...ICON} />
          </ButtonLink>
        </CtaBand>
      </div>
    </div>
  );
}
