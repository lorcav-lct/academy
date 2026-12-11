import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { CERTIFICATIONS } from "@/lib/constants/certifications";
import {
  cohortHref,
  cohortName,
  EDITION,
  enrollmentLabel,
  type Cohort,
} from "@/lib/constants/edition";
import { cn } from "@/lib/utils";
import { ButtonLink, display, Dot, ICON, SectionHead, Tag } from "../ui";
import { Reveal } from "../reveal";
import s from "../v27.module.css";
import { CERTS, COHORT_BANNER, COHORT_PERKS } from "./content";

export function Certs() {
  return (
    <section
      id="certificazioni"
      aria-labelledby="certs-title"
      className="scroll-mt-24 pt-20 lg:pt-[110px]"
    >
      <Reveal>
        <SectionHead
          id="certs-title"
          title={CERTS.title}
          aside={
            <ButtonLink href={CERTS.cta.href} variant="ink">
              {CERTS.cta.label} <ArrowRight {...ICON} />
            </ButtonLink>
          }
        />
      </Reveal>
      <Reveal className="grid gap-5 lg:grid-cols-3">
        {CERTIFICATIONS.map((c) => (
          <article
            key={c.id}
            className="grid content-start gap-4 rounded-v27-card bg-v27-surface p-7 shadow-v27-ring transition duration-300 hover:-translate-y-1 hover:shadow-v27-lift"
          >
            <div className="flex items-start justify-between">
              <div className="grid h-[72px] w-[72px] place-items-center rounded-v27-tile bg-v27-canvas">
                <Image
                  src={c.logo}
                  alt={c.issuer}
                  width={56}
                  height={56}
                  className="h-14 w-14 object-contain"
                />
              </div>
              <Tag variant={c.packs === "pro-elite" ? "ink" : "peach"}>
                {c.packs === "all" ? "Tutti i pack" : c.packsLabel}
              </Tag>
            </div>
            <h3 className="font-grotesk text-2xl font-semibold leading-[1.1] tracking-[-0.02em]">
              {c.title} {c.titleAccent}
            </h3>
            <p className="text-sm leading-relaxed text-v27-muted">
              {c.issuer} · {c.recognition}. {c.shortDescription}
            </p>
          </article>
        ))}
      </Reveal>
    </section>
  );
}

/** Home: brief, edition-aware mention linking to the cohort landing. */
export function CohortBanner({
  attached = false,
}: {
  /**
   * Glued under the block above: no gap and no own reveal. Both blocks keep
   * their rounded corners, so the joint pinches into a curved waist.
   */
  attached?: boolean;
}) {
  const Frame = attached ? "div" : Reveal;
  return (
    <section
      aria-labelledby="cohort-banner-title"
      className={attached ? undefined : "pt-20 lg:pt-[110px]"}
    >
      <Frame className="relative grid items-center gap-8 overflow-hidden rounded-v27-panel bg-v27-orange p-6 sm:p-10 lg:grid-cols-[1fr_auto] lg:gap-12 lg:p-14">
        <span aria-hidden className={s.watermarkSm}>
          {EDITION.number}
        </span>
        <div className="relative">
          <Tag variant="white">
            <Dot className="bg-v27-orange-ink" />
            {enrollmentLabel(EDITION)}
          </Tag>
          <h2
            id="cohort-banner-title"
            className={display("mt-6 text-[clamp(34px,4.2vw,56px)]")}
          >
            {COHORT_BANNER.title}
          </h2>
          <p className="mt-5 text-base sm:text-[17px]">{COHORT_BANNER.text}</p>
        </div>
        <ButtonLink
          href={cohortHref(EDITION)}
          variant="ink"
          className="relative justify-self-start lg:justify-self-end"
        >
          {COHORT_BANNER.cta} <ArrowRight {...ICON} />
        </ButtonLink>
      </Frame>
    </section>
  );
}

/** Landing: full cohort panel (seats + edition-independent perks). */
export function CohortPanel({
  cohort,
  lead,
  text,
}: {
  cohort: Cohort;
  lead: string;
  text: string;
}) {
  return (
    <Reveal className="relative grid gap-[50px] overflow-hidden rounded-v27-panel bg-v27-orange px-[22px] py-[30px] lg:grid-cols-[1.2fr_1fr] lg:p-14">
      <span aria-hidden className={s.watermark}>
        {cohort.number}
      </span>
      <div className="relative">
        <Tag variant="ink">
          {enrollmentLabel(cohort)} · Edizione {cohort.labelLong}
        </Tag>
        <h1
          className={display("mb-[18px] mt-4 text-[clamp(52px,6.8vw,100px)]")}
        >
          {cohortName(cohort).toUpperCase()}
        </h1>
        <p className="max-w-[26ch] text-[21px] font-medium leading-[1.35]">
          {lead}
        </p>
        <p className="mt-3.5 max-w-[50ch] text-[15px] leading-relaxed">
          {text}
        </p>
        <div
          className={cn(
            "mt-[30px] flex max-w-[470px] items-center gap-4 rounded-v27-tile bg-v27-ink px-5 py-4 text-white",
          )}
        >
          <b className="font-grotesk text-[56px] font-semibold leading-none text-v27-orange">
            {cohort.seats}
          </b>
          <span className="text-[13px] leading-normal">
            <em className="block font-medium not-italic">
              Posti · per edizione
            </em>
            Ogni posto è riservato a chi dimostra la determinazione giusta. Non
            si entra per caso.
          </span>
        </div>
      </div>
      <ol className="relative grid content-start gap-3">
        {COHORT_PERKS.map((p, i) => (
          <li
            key={p.title}
            className="grid grid-cols-[44px_1fr] gap-3.5 rounded-v27-tile bg-v27-surface px-5 py-[18px]"
          >
            <span
              aria-hidden
              className="grid h-11 w-11 place-items-center rounded-xl bg-v27-ink font-semibold text-v27-orange"
            >
              0{i + 1}
            </span>
            <div>
              <b className="text-[15px] font-semibold">{p.title}</b>
              <small className="mb-1.5 mt-0.5 block text-xs font-medium text-v27-orange-ink">
                {p.label} · {p.sub}
              </small>
              <p className="text-[13px] leading-relaxed text-v27-muted">
                {p.text}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </Reveal>
  );
}
