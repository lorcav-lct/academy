import Link from "next/link";
import { Globe, Sparkles } from "lucide-react";
import type { MasterclassOffer } from "@/lib/masterclass/offer";
import { euro } from "../home/content";
import { Reveal } from "../reveal";
import { display, Mark, SectionHead, Tag } from "../ui";
import { Section } from "../page-blocks";
import { FacultyPhotos, MasterclassCard, teachersOf } from "./card";
import { Countdown } from "./countdown";
import { MC_PAGE, REASONS } from "./content";

export function MasterclassGrid({ offers }: { offers: MasterclassOffer[] }) {
  const next = offers.filter((o) => o.status !== "past");
  const past = offers.filter((o) => o.status === "past");
  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {next.map((o, i) => (
          <li key={`${o.workshop.slug}-${o.edition}`}>
            <MasterclassCard offer={o} priority={i < 3} />
          </li>
        ))}
      </ul>
      {past.length > 0 && (
        <Reveal className="mt-12">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            {/* TODO(copy) */}
            <h3 className="font-grotesk text-2xl font-semibold tracking-[-0.02em]">
              Già svolte in questa edizione
            </h3>
            {past.some((o) => o.inSalePacks) && (
              <p className="text-sm text-v27-muted">
                Restano selezionabili nei pack PRO ed Elite.
              </p>
            )}
          </div>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {past.map((o) => (
              <li key={`${o.workshop.slug}-${o.edition}`}>
                <Link
                  href={o.href}
                  className="group flex h-full items-center gap-3 rounded-v27-tile bg-v27-surface p-3 shadow-v27-ring transition hover:shadow-v27-lift"
                >
                  <span className="relative size-14 flex-none overflow-hidden rounded-xl bg-v27-peach">
                    <FacultyPhotos
                      teachers={teachersOf(o.workshop.teacherSlugs).slice(0, 1)}
                      sizes="56px"
                      muted
                    />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[15px] font-semibold">
                      {o.workshop.title}
                    </span>
                    <span className="block truncate text-xs text-v27-muted">
                      {o.workshop.trainerLabel}
                    </span>
                    <span className="block text-xs text-v27-muted line-through">
                      {o.dateLabel}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>
      )}
    </>
  );
}

/**
 * Sales mode: the live masterclass promo as one flat strip — name, lowest
 * promo price and the countdown. Renders nothing without a discount.
 */
export function PromoStrip({ offers }: { offers: MasterclassOffer[] }) {
  const discounted = offers.filter(
    (o) => o.buyable && o.pricing && o.pricing.final < o.pricing.original,
  );
  if (discounted.length === 0) return null;
  const lowest = Math.min(...discounted.map((o) => o.pricing!.final));
  const lead = discounted[0].pricing!;
  const endsAt = discounted
    .map((o) => o.pricing!.promoEndsAt)
    .filter((d): d is string => !!d)
    .sort()[0];
  return (
    <Reveal className="mt-10">
      <div className="flex flex-col gap-5 rounded-v27-card bg-v27-ink p-6 text-white sm:p-7 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <Tag variant="orange">
            <Sparkles size={13} strokeWidth={2.25} aria-hidden />
            {lead.promoName ?? "Promo"}
          </Tag>
          <p className="mt-3 font-grotesk text-[28px] font-semibold leading-tight tracking-[-0.02em]">
            {/* TODO(copy) */}
            Masterclass da{" "}
            <span className="text-v27-orange">{euro(lowest)}</span>
          </p>
          {lead.promoSubtitle && (
            <p className="mt-1 text-sm text-white/70">{lead.promoSubtitle}</p>
          )}
        </div>
        {endsAt && <Countdown endsAt={endsAt} tone="dark" />}
      </div>
    </Reveal>
  );
}

export function MethodSection() {
  return (
    <Section id="metodo" labelledBy="metodo-t">
      <Reveal>
        <SectionHead
          id="metodo-t"
          title={
            <>
              La specializzazione verticale <Mark>non è un&apos;opzione.</Mark>
            </>
          }
          aside={MC_PAGE.methodText}
        />
      </Reveal>
      <ol className="grid gap-4 lg:grid-cols-3">
        {REASONS.map((r) => (
          <li key={r.number}>
            <Reveal className="h-full">
              <article className="flex h-full flex-col rounded-v27-card bg-v27-surface p-6 shadow-v27-ring sm:p-7">
                <span className="font-grotesk text-sm font-semibold text-v27-orange-ink">
                  {r.number}
                </span>
                <h3 className="mt-4 font-grotesk text-2xl font-semibold leading-tight tracking-[-0.02em]">
                  {r.title}
                </h3>
                <p className="mt-3 text-[15px] leading-relaxed text-v27-muted">
                  {r.body}
                </p>
              </article>
            </Reveal>
          </li>
        ))}
      </ol>
      <Reveal className="mt-4">
        <div className="rounded-v27-card bg-v27-peach p-6 sm:p-8">
          <p className="text-[13px] font-medium">{MC_PAGE.whoTitle}</p>
          <p className="mt-3 max-w-[80ch] text-[17px] leading-relaxed">
            {MC_PAGE.whoText}{" "}
            <b className="font-semibold">{MC_PAGE.whoStrong}</b>
          </p>
        </div>
      </Reveal>
    </Section>
  );
}

/** International line: own panel, sold separately, never in packs. */
export function InternationalSection({
  offers,
}: {
  offers: MasterclassOffer[];
}) {
  if (offers.length === 0) return null;
  return (
    <Section id="masterclass-international" labelledBy="intl-t">
      <div className="grid gap-8 rounded-v27-panel bg-v27-ink p-6 text-white sm:p-10 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-14 lg:p-14">
        <Reveal>
          <Tag variant="orange">
            <Globe size={13} strokeWidth={2.25} aria-hidden /> International
          </Tag>
          <h2
            id="intl-t"
            className={display(
              "mt-5 max-w-[14ch] text-[clamp(34px,4.2vw,56px)]",
            )}
          >
            L&apos;élite internazionale in aula con te.
          </h2>
          <p className="mt-5 max-w-[52ch] text-[15px] leading-relaxed text-white/70">
            {MC_PAGE.intlIntro}
          </p>
        </Reveal>
        <ul
          className={
            offers.length > 1
              ? "grid gap-4 sm:grid-cols-2"
              : "grid w-full max-w-[460px] gap-4 lg:justify-self-end"
          }
        >
          {offers.map((o) => (
            <li key={`${o.workshop.slug}-${o.edition}`} className="text-v27-ink">
              <MasterclassCard offer={o} />
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
