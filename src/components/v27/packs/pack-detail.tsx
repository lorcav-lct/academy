import Link from "next/link";
import {
  ArrowRight,
  BedDouble,
  Check,
  GraduationCap,
  ShieldCheck,
} from "lucide-react";
import { COURSES } from "@/lib/constants/courses";
import { cohortName } from "@/lib/constants/edition";
import { type AcademyProduct } from "@/lib/constants/packs";
import type { PackOffer } from "@/lib/packs/offer";
import { Reveal } from "../reveal";
import { ButtonLink, ICON, Mark, SectionHead, Tag } from "../ui";
import { PageHeader, Section } from "../page-blocks";
import { PACK_COPY, PATH } from "../home/content";
import { PACK_DETAIL } from "./content";
import { EnrolmentNotice, masterclassOptions, Price } from "./pack-ui";
import { MasterclassPicker, PackBuyButton } from "./purchase";

function PriceCard({
  pack,
  offer,
}: {
  pack: AcademyProduct;
  offer: PackOffer;
}) {
  const picks = pack.masterclassSelectionCount ?? 0;
  return (
    <div className="rounded-v27-card bg-v27-surface p-6 shadow-v27-ring sm:p-7">
      <p className="text-[13px] text-v27-muted">
        Pack {pack.name} · {pack.subtitle}
      </p>
      <div className="mt-2">
        <Price pricing={offer.pricing[pack.slug]} />
      </div>
      {offer.pricing[pack.slug].promoSubtitle && (
        <p className="mt-2 text-sm font-medium text-v27-orange-ink">
          {offer.pricing[pack.slug].promoSubtitle}
        </p>
      )}
      <p className="mt-2 text-[13px] text-v27-muted">
        Pagamento rateale disponibile · Iscrizione vincolata? No.
      </p>
      {!offer.closed[pack.slug] && (
        <div className="mt-4">
          <EnrolmentNotice offer={offer} compact />
        </div>
      )}
      <div className="mt-5">
        {offer.closed[pack.slug] ? (
          <ButtonLink href="#iscrizione" variant="white" className="w-full">
            {/* TODO(copy) */}
            Iscrizioni chiuse · lista d&apos;attesa
          </ButtonLink>
        ) : picks > 0 ? (
          <ButtonLink href="#iscrizione" variant="orange" className="w-full">
            {/* TODO(copy) */}
            Scegli le {picks} masterclass <ArrowRight {...ICON} />
          </ButtonLink>
        ) : (
          <PackBuyButton
            packSlug={pack.slug}
            edition={offer.edition}
            label={`Scegli ${pack.name}`}
            closed={false}
            className="w-full"
          />
        )}
      </div>
    </div>
  );
}

export function PackDetail({
  pack,
  offer,
}: {
  pack: AcademyProduct;
  offer: PackOffer;
}) {
  const copy = PACK_DETAIL[pack.slug];
  const picks = pack.masterclassSelectionCount ?? 0;
  const blocks = [...COURSES]
    .filter((c) => c.type === "block")
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const others = offer.bundles.filter((b) => b.slug !== pack.slug);
  const hasFipe = pack.includes.some((i) => i.includes("FIPE"));

  return (
    <>
      <PageHeader
        back={{ href: "/pack", label: "Tutti i pack" }}
        eyebrow={`${cohortName(offer.cohort)} · ${offer.cohort.label} — Solo ${offer.cohort.seats} posti`}
        title={
          <>
            Pack <Mark>{pack.name}.</Mark>
          </>
        }
        lead={
          <>
            <b className="font-semibold text-v27-ink">{copy.headline}</b>{" "}
            {copy.promise}
          </>
        }
        aside={<PriceCard pack={pack} offer={offer} />}
      />

      <dl className="mt-10 grid gap-3 md:grid-cols-3">
        {copy.guarantees.map((g) => (
          <div
            key={g.label}
            className="flex items-center gap-4 rounded-v27-tile bg-v27-surface p-5 shadow-v27-ring"
          >
            <ShieldCheck
              size={22}
              strokeWidth={2}
              className="flex-none text-v27-orange-ink"
              aria-hidden
            />
            <div>
              <dt className="text-[15px] font-semibold">{g.label}</dt>
              <dd className="text-[13px] text-v27-muted">{g.sub}</dd>
            </div>
          </div>
        ))}
      </dl>

      <Section labelledBy="include-t">
        <Reveal>
          <SectionHead
            id="include-t"
            title={
              <>
                Cosa <Mark>include.</Mark>
              </>
            }
            aside={PACK_COPY[pack.slug].tagline}
          />
        </Reveal>
        <div className="grid items-start gap-4 lg:grid-cols-[1fr_1.1fr]">
          <Reveal className="grid gap-3">
            {copy.highlights?.map((h) => (
              <div
                key={h.text}
                className="flex gap-4 rounded-v27-card bg-v27-ink p-6 text-white"
              >
                <span className="grid size-11 flex-none place-items-center rounded-xl bg-white/10 text-v27-orange">
                  {h.icon === "bed" ? (
                    <BedDouble size={20} strokeWidth={2} aria-hidden />
                  ) : (
                    <GraduationCap size={20} strokeWidth={2} aria-hidden />
                  )}
                </span>
                <div>
                  <p className="font-grotesk text-xl font-semibold">{h.text}</p>
                  <p className="mt-1 text-sm leading-relaxed text-white/70">
                    {h.sub}
                  </p>
                </div>
              </div>
            ))}
            {copy.extras.map((x) => (
              <div
                key={x.text}
                className="rounded-v27-tile bg-v27-surface p-5 shadow-v27-ring"
              >
                <p className="text-[15px] font-semibold">{x.text}</p>
                <p className="mt-1 text-[13px] text-v27-muted">{x.sub}</p>
              </div>
            ))}
          </Reveal>
          <Reveal>
            <ul className="grid gap-2 rounded-v27-card bg-v27-surface p-5 shadow-v27-ring sm:p-6">
              {pack.includes.map((inc) => (
                <li key={inc} className="flex items-start gap-3 text-[15px]">
                  <span
                    aria-hidden
                    className="mt-0.5 grid h-5 w-5 flex-none place-items-center rounded-md bg-v27-peach text-v27-orange-ink"
                  >
                    <Check size={13} strokeWidth={3} />
                  </span>
                  {inc}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </Section>

      <Section labelledBy="blocchi-t">
        <Reveal>
          <SectionHead
            id="blocchi-t"
            title={
              <>
                Il percorso, <Mark>blocco per blocco.</Mark>
              </>
            }
            aside={PATH.intro}
          />
        </Reveal>
        <Reveal className="grid gap-3 md:grid-cols-3">
          {blocks.map((c, i) => (
            <Link
              key={c.slug}
              href={`/percorso/${c.slug}`}
              className="group flex flex-col rounded-v27-card bg-v27-surface p-6 shadow-v27-ring transition hover:shadow-v27-lift"
            >
              <span className="text-[13px] text-v27-muted">
                Blocco {["I", "II", "III"][i]} · {offer.cohort.seasons[c.slug]}
              </span>
              <span className="mt-2 font-grotesk text-[28px] font-semibold leading-none">
                {c.blockName}
              </span>
              <span className="mt-2 text-sm text-v27-muted">
                {PATH.taglines[c.slug]} · {c.area}
              </span>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold">
                Programma
                <ArrowRight
                  size={16}
                  strokeWidth={2.25}
                  className="text-v27-orange-ink transition-transform group-hover:translate-x-1"
                  aria-hidden
                />
              </span>
            </Link>
          ))}
        </Reveal>
        {hasFipe && (
          <Link
            href="/percorso/fipe-personal-trainer"
            className="group mt-3 flex items-center justify-between gap-4 rounded-v27-card bg-v27-ink p-6 text-white transition hover:-translate-y-0.5"
          >
            <span>
              <span className="block text-[13px] text-white/60">
                Incluso nel Pack {pack.name}
              </span>
              <b className="font-grotesk text-2xl font-semibold">
                Personal Trainer FIPE · I Livello
              </b>
            </span>
            <ArrowRight
              size={20}
              strokeWidth={2.25}
              className="flex-none text-v27-orange transition-transform group-hover:translate-x-1"
              aria-hidden
            />
          </Link>
        )}
      </Section>

      <Section id="iscrizione" labelledBy="iscrizione-t">
        {offer.closed[pack.slug] ? (
          <EnrolmentNotice offer={offer} closed />
        ) : picks > 0 ? (
          <>
            <Reveal>
              <SectionHead
                id="iscrizione-t"
                title={
                  <>
                    Scegli le tue <Mark>{picks} masterclass.</Mark>
                  </>
                }
                aside="Sessioni esclusive con specialisti di caratura internazionale. Selezioni i percorsi affini al tuo profilo durante l'iscrizione."
              />
            </Reveal>
            <MasterclassPicker
              packSlug={pack.slug}
              edition={offer.edition}
              packName={pack.name}
              count={picks}
              options={masterclassOptions(offer.workshops)}
              closed={offer.closed[pack.slug]}
            />
          </>
        ) : (
          <div className="grid gap-6 rounded-v27-panel bg-v27-ink p-8 text-white sm:p-10 lg:grid-cols-[1fr_auto] lg:items-center lg:p-14">
            <div>
              <h2
                id="iscrizione-t"
                className="font-grotesk text-[clamp(32px,4vw,52px)] font-semibold leading-none tracking-[-0.035em]"
              >
                Pronto per <Mark>{pack.name}?</Mark>
              </h2>
              <p className="mt-4 max-w-[56ch] text-[15px] leading-relaxed text-white/70">
                {PACK_COPY[pack.slug].audience}
              </p>
            </div>
            <PackBuyButton
              packSlug={pack.slug}
              edition={offer.edition}
              label={`Scegli ${pack.name}`}
              closed={offer.closed[pack.slug]}
            />
          </div>
        )}
      </Section>

      <nav
        aria-label="Altri pack"
        className="mt-20 grid gap-3 sm:grid-cols-2 lg:mt-[110px]"
      >
        {others.map((o) => (
          <Link
            key={o.slug}
            href={`/pack/${o.slug}`}
            className="group flex items-center justify-between gap-4 rounded-v27-card bg-v27-surface p-6 shadow-v27-ring transition hover:shadow-v27-lift"
          >
            <span>
              <span className="block text-[13px] text-v27-muted">
                {PACK_COPY[o.slug]?.audience}
              </span>
              <b className="font-grotesk text-2xl font-semibold">
                Pack {o.name}
              </b>
            </span>
            <span className="flex items-center gap-3">
              {o.highlighted && <Tag variant="orange">Il più scelto</Tag>}
              <ArrowRight
                size={20}
                strokeWidth={2.25}
                className="text-v27-orange-ink transition-transform group-hover:translate-x-1"
                aria-hidden
              />
            </span>
          </Link>
        ))}
      </nav>
    </>
  );
}
