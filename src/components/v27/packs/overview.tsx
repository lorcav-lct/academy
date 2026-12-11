import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Minus } from "lucide-react";
import { getBundles, type AcademyProduct } from "@/lib/constants/packs";
import { getMasterclassProducts } from "@/lib/constants/packs";
import type { Workshop } from "@/lib/constants/workshops";
import type { PackOffer } from "@/lib/packs/offer";
import { cn } from "@/lib/utils";
import { Reveal } from "../reveal";
import { buttonClass, ICON, Mark, SectionHead, Tag } from "../ui";
import { euro, PACK_COPY } from "../home/content";
import { Price } from "./pack-ui";
import { PACKS_PAGE } from "./content";

/** The three bundles side by side: price, key perks, one way in. */
export function PackCards({ offer }: { offer: PackOffer }) {
  return (
    <div className="grid items-start gap-5 lg:grid-cols-3">
      {getBundles().map((p) => {
        const copy = PACK_COPY[p.slug];
        if (!copy) return null;
        const feat = !!p.highlighted;
        return (
          <article
            key={p.slug}
            className={cn(
              "relative flex flex-col rounded-v27-card bg-v27-surface p-3 transition duration-300 hover:shadow-v27-lift",
              feat
                ? "shadow-[0_0_0_3px_#f09226,0_30px_50px_-24px_rgb(240_146_38/0.6)] lg:-translate-y-2.5"
                : "shadow-v27-ring",
            )}
          >
            <div className="relative aspect-[2/1] overflow-hidden rounded-2xl">
              <Image
                src={copy.img}
                alt=""
                fill
                sizes="(min-width: 1024px) 420px, 95vw"
                className="object-cover"
              />
              {(copy.badge || feat) && (
                <Tag
                  variant="ink"
                  className="absolute left-3 top-3"
                >
                  {/* TODO(copy) "Il più scelto" */}
                  {copy.badge ?? "Il più scelto"}
                </Tag>
              )}
            </div>
            <div className="flex flex-1 flex-col gap-3.5 px-2.5 pb-2 pt-[18px]">
              <p className="text-[13px] text-v27-muted">{copy.audience}</p>
              <h3 className="font-grotesk text-[34px] font-semibold leading-none tracking-[-0.03em]">
                <Link
                  href={`/pack/${p.slug}`}
                  className="after:absolute after:inset-0 after:rounded-v27-card focus-visible:outline-none"
                >
                  Pack {p.name}
                </Link>
              </h3>
              <Price pricing={offer.pricing[p.slug]} size="md" />
              <p className="text-sm leading-relaxed text-v27-muted">
                {copy.tagline}
              </p>
              <ul className="grid gap-2 text-sm">
                <li className="flex items-start gap-2.5">
                  <CheckDot />
                  3 blocchi · {copy.weekend} weekend in presenza
                </li>
                {copy.includes.map((inc) => (
                  <li key={inc} className="flex items-start gap-2.5">
                    <CheckDot />
                    {inc}
                  </li>
                ))}
              </ul>
              <span
                className={buttonClass(
                  feat ? "orange" : "ink",
                  "pointer-events-none mt-auto w-full",
                )}
                aria-hidden
              >
                Scopri {p.name} <ArrowRight {...ICON} />
              </span>
            </div>
          </article>
        );
      })}
    </div>
  );
}

function CheckDot() {
  return (
    <span
      aria-hidden
      className="grid h-5 w-5 flex-none place-items-center rounded-md bg-v27-peach text-v27-orange-ink"
    >
      <Check size={13} strokeWidth={3} />
    </span>
  );
}

type Cell = boolean | string;
const has = (p: AcademyProduct, needle: string) =>
  p.includes.some((i) => i.includes(needle));

const ROWS: { label: string; value: (p: AcademyProduct) => Cell }[] = [
  { label: "3 blocchi formativi · 9 mesi in presenza", value: () => true },
  {
    label: "Weekend in presenza",
    value: (p) => `${PACK_COPY[p.slug]?.weekend ?? 6}`,
  },
  {
    label: "Functional Strength Master Trainer (CSEN)",
    value: (p) => has(p, "Master Trainer"),
  },
  { label: "2.0 CEU NSCA", value: (p) => has(p, "NSCA") },
  { label: "Personal Trainer FIPE", value: (p) => has(p, "FIPE") },
  {
    label: "Masterclass a scelta",
    value: (p) =>
      p.masterclassSelectionCount ? `${p.masterclassSelectionCount}` : false,
  },
  { label: "Vitto e alloggio", value: (p) => !!p.includesAccommodation },
  { label: "Materiale didattico digitale", value: (p) => has(p, "Materiale") },
  {
    label: "Community Lacertosus",
    value: (p) => (has(p, "prioritario") ? "Prioritario" : true),
  },
];

function CellValue({ v }: { v: Cell }) {
  if (v === true)
    return (
      <Check
        size={18}
        strokeWidth={2.75}
        className="mx-auto text-v27-orange-ink"
        aria-label="Incluso"
      />
    );
  if (v === false)
    return (
      <Minus
        size={18}
        strokeWidth={2.25}
        className="mx-auto text-v27-line"
        aria-label="Non incluso"
      />
    );
  return <span className="text-sm font-semibold">{v}</span>;
}

/** Feature matrix, derived from packs.ts so it can't drift. */
export function CompareTable({ offer }: { offer: PackOffer }) {
  const bundles = getBundles();
  return (
    <div className="overflow-x-auto rounded-v27-card bg-v27-surface shadow-v27-ring">
      <table className="w-full min-w-[620px] border-collapse text-left">
        <caption className="sr-only">Confronto dei pack</caption>
        <thead>
          <tr>
            <th
              scope="col"
              className="p-5 text-[13px] font-medium text-v27-muted"
            >
              Cosa include
            </th>
            {bundles.map((p) => (
              <th
                key={p.slug}
                scope="col"
                className={cn(
                  "w-[19%] p-5 text-center",
                  p.highlighted && "bg-v27-peach",
                )}
              >
                <Link
                  href={`/pack/${p.slug}`}
                  className="font-grotesk text-xl font-semibold hover:text-v27-orange-ink"
                >
                  {p.name}
                </Link>
                <span className="mt-1 block text-[13px] font-medium text-v27-muted">
                  {euro(offer.pricing[p.slug].final)}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map((row) => (
            <tr key={row.label} className="border-t border-v27-line">
              <th scope="row" className="p-4 pl-5 text-sm font-medium">
                {row.label}
              </th>
              {bundles.map((p) => (
                <td
                  key={p.slug}
                  className={cn(
                    "p-4 text-center",
                    p.highlighted && "bg-v27-peach",
                  )}
                >
                  <CellValue v={row.value(p)} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Single masterclasses, bought on their own page. */
export function MasterclassList({ workshops }: { workshops: Workshop[] }) {
  const products = getMasterclassProducts().filter((p) =>
    workshops.some((w) => w.slug === p.workshopSlug),
  );
  if (products.length === 0) return null;
  return (
    <>
      <Reveal>
        <SectionHead
          id="masterclass-t"
          title={
            <>
              {/* TODO(copy) */}
              Oppure una <Mark>singola masterclass.</Mark>
            </>
          }
          aside={PACKS_PAGE.masterclassIntro}
        />
      </Reveal>
      <Reveal>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p) => {
            const w = workshops.find((x) => x.slug === p.workshopSlug);
            return (
              <li key={p.slug}>
                <Link
                  href={`/masterclass/${p.workshopSlug}`}
                  className="group flex h-full flex-col rounded-v27-tile bg-v27-surface p-5 shadow-v27-ring transition hover:shadow-v27-lift"
                >
                  <span className="font-grotesk text-lg font-semibold leading-tight">
                    {p.name.replace(/^Masterclass\s+/i, "")}
                  </span>
                  <span className="mt-1 text-[13px] text-v27-muted">
                    {w?.trainerLabel}
                  </span>
                  <span className="mt-auto flex items-center justify-between pt-4">
                    <span className="text-[15px] font-semibold">
                      {p.priceCents > 0
                        ? euro(p.priceCents)
                        : "Prezzo in arrivo"}
                    </span>
                    <ArrowRight
                      size={18}
                      strokeWidth={2.25}
                      className="text-v27-orange-ink transition-transform group-hover:translate-x-1"
                      aria-hidden
                    />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </Reveal>
    </>
  );
}
