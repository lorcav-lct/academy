import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  cohortHref,
  cohortName,
  getCohort,
  LANDING_COHORTS,
} from "@/lib/constants/edition";
import { ArrowRight } from "lucide-react";
import { ButtonLink, CONTAINER, ICON } from "@/components/v27/ui";
import { Certs, CohortPanel } from "@/components/v27/home/certs-cohort";
import { Packs } from "@/components/v27/home/mentors-packs";
import { Curriculum } from "@/components/v27/home/curriculum-faq";
import { Reveal } from "@/components/v27/reveal";

export const dynamicParams = false;

export function generateStaticParams() {
  return LANDING_COHORTS.map((c) => ({ number: c.number }));
}

type Props = { params: Promise<{ number: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const cohort = getCohort((await params).number);
  if (!cohort) return {};
  const title = `${cohortName(cohort)} — Edizione ${cohort.label}`;
  const description = `${cohortName(cohort)} di Lacertosus Academy: 9 mesi di formazione in presenza da ${cohort.startMonth}, ${cohort.seats} posti, 3 certificazioni riconosciute.`;
  return {
    title,
    description,
    alternates: { canonical: cohortHref(cohort) },
    openGraph: { title, description, url: cohortHref(cohort) },
  };
}

export default async function CohortPage({ params }: Props) {
  const cohort = getCohort((await params).number);
  if (!cohort) notFound();

  return (
    <div data-design="v27" className="text-v27-ink">
      <div className={`${CONTAINER} pt-8 lg:pt-[50px]`}>
        {/* TODO(copy): lead/text are drafts — awaiting client approval. */}
        <CohortPanel
          cohort={cohort}
          lead={`La ${cohortName(cohort)} dell'Academy parte a ${cohort.startMonth}.`}
          text={`9 mesi di formazione in presenza, tre blocchi progressivi — FUNCTION, STRENGTH, SCIENCE — e 3 certificazioni riconosciute. ${cohort.seats} posti, accesso con test d'ingresso.`}
        />
        <Reveal className="mt-6 flex flex-wrap gap-3">
          <ButtonLink href="#pack" variant="orange">
            Scopri i Pack <ArrowRight {...ICON} />
          </ButtonLink>
          <ButtonLink href={`/calendario?edizione=${cohort.number}`} variant="white">
            Il calendario {cohort.label}
          </ButtonLink>
        </Reveal>
        <Curriculum cohort={cohort} />
        <Certs />
        <Packs />
      </div>
    </div>
  );
}
