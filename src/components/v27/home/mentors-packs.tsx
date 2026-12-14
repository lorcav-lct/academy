import Image from "next/image";
import { ArrowRight, Check } from "lucide-react";
import { getBundles } from "@/lib/constants/packs";
import { EDITION } from "@/lib/constants/edition";
import { getCatalog } from "@/lib/catalog/server";
import {
  bundleSaleEditions,
  getOffer,
  productForEdition,
} from "@/lib/catalog/catalog";
import { getOrderedTeachers, TEACHERS } from "@/lib/constants/teachers";
import { cn } from "@/lib/utils";
import { ButtonLink, buttonClass, ICON, Mark, SectionHead, Tag } from "../ui";
import Link from "next/link";
import { Reveal } from "../reveal";
import { euro, PACK_COPY, PACKS_COPY, TEACHERS_COPY } from "./content";

const MENTORS_SHOWN = 8;

export function Mentors() {
  const mentors = getOrderedTeachers()
    .filter((t) => t.image_url)
    .slice(0, MENTORS_SHOWN);

  return (
    <section
      id="docenti"
      aria-labelledby="docenti-title"
      className="scroll-mt-24 pt-20 lg:pt-[110px]"
    >
      <Reveal>
        <SectionHead
          id="docenti-title"
          title={
            <>
              {TEACHERS.length} {TEACHERS_COPY.titleA}{" "}
              <Mark>{TEACHERS_COPY.titleB}</Mark>
            </>
          }
          aside={
            <ButtonLink href="/docenti" variant="white">
              {TEACHERS_COPY.cta} <ArrowRight {...ICON} />
            </ButtonLink>
          }
        />
      </Reveal>
      <Reveal className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {mentors.map((t) => (
          <article
            key={t.slug}
            className="group rounded-v27-card bg-v27-surface px-3 pb-[18px] pt-3 shadow-v27-ring"
          >
            <div className="relative aspect-square overflow-hidden rounded-2xl bg-v27-peach">
              <Image
                src={t.image_url!}
                alt={t.name}
                fill
                sizes="(min-width: 1024px) 280px, 45vw"
                className="object-cover object-[center_18%] transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <h3 className="mx-1.5 mb-1 mt-3.5 text-base font-semibold">
              {t.name}
            </h3>
            <p className="mx-1.5 line-clamp-2 text-xs leading-normal text-v27-muted">
              {t.role}
            </p>
          </article>
        ))}
      </Reveal>
    </section>
  );
}

export async function Packs() {
  // Prices and listing of the edition whose packs are on sale.
  const catalog = await getCatalog();
  const edition = bundleSaleEditions(catalog).at(-1) ?? EDITION.number;
  const bundles = getBundles()
    .filter((b) => getOffer(catalog, edition, b.slug)?.listed ?? true)
    .map((b) => productForEdition(catalog, b, edition));

  return (
    <section
      id="pack"
      aria-labelledby="pack-title"
      className="scroll-mt-24 pt-20 lg:pt-[110px]"
    >
      <Reveal>
        <SectionHead
          id="pack-title"
          title={
            <>
              {PACKS_COPY.titleA} <Mark>{PACKS_COPY.titleB}</Mark>
            </>
          }
          aside={PACKS_COPY.intro}
        />
      </Reveal>
      <Reveal className="grid items-start gap-5 lg:grid-cols-3">
        {bundles.map((p) => {
          const copy = PACK_COPY[p.slug];
          if (!copy) return null;
          const feat = !!p.highlighted;
          return (
            <article
              key={p.slug}
              className={cn(
                "flex flex-col rounded-v27-card bg-v27-surface p-3 transition duration-300",
                feat
                  ? "shadow-[0_0_0_3px_#f09226,0_30px_50px_-24px_rgb(240_146_38/0.6)] lg:-translate-y-2.5"
                  : "shadow-v27-ring",
              )}
            >
              <div className="relative aspect-[16/10] overflow-hidden rounded-2xl">
                <Image
                  src={copy.img}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 390px, 95vw"
                  className="object-cover"
                />
                {copy.badge && (
                  <Tag variant="ink" className="absolute left-3 top-3">
                    {copy.badge}
                  </Tag>
                )}
              </div>
              <div className="grid gap-3.5 px-2.5 pb-2 pt-[18px]">
                <div className="flex flex-wrap gap-1.5">
                  <Tag>9 mesi</Tag>
                  <Tag>{copy.weekend} weekend</Tag>
                  <Tag variant="white">{copy.audience}</Tag>
                </div>
                <h3 className="font-grotesk text-[32px] font-semibold tracking-[-0.03em]">
                  Pack {p.name}
                </h3>
                <p className="text-sm leading-relaxed text-v27-muted">
                  {copy.tagline}
                </p>
                <ul className="grid gap-2 text-sm">
                  {copy.includes.map((inc) => (
                    <li key={inc} className="flex items-start gap-2.5">
                      <span
                        aria-hidden
                        className="grid h-5 w-5 flex-none place-items-center rounded-md bg-v27-peach text-v27-orange-ink"
                      >
                        <Check size={13} strokeWidth={3} />
                      </span>
                      {inc}
                    </li>
                  ))}
                </ul>
                <div className="flex items-center justify-between border-t border-dashed border-v27-line pt-4">
                  <div className="font-grotesk text-[30px] font-semibold tracking-[-0.02em]">
                    {euro(p.priceCents)}
                  </div>
                  <Link
                    href={`/pack/${p.slug}`}
                    aria-label={`Scopri il Pack ${p.name}`}
                    className={buttonClass(
                      feat ? "orange" : "ink",
                      "h-[46px] text-sm",
                    )}
                  >
                    Scopri {p.name}
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </Reveal>
    </section>
  );
}
