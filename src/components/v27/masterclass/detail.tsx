import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  getMasterclassContent,
  masterclassDomain,
} from "@/lib/constants/masterclass-content";
import type { MasterclassOffer } from "@/lib/masterclass/offer";
import { Reveal } from "../reveal";
import { ButtonLink, ICON, SectionHead } from "../ui";
import { CtaBand, PageHeader, Section } from "../page-blocks";
import { PackBuyButton } from "../packs/purchase";
import { BuyCard } from "./buy-card";
import { MasterclassCard, teachersOf } from "./card";
import { interestHref } from "./content";
import { ContentSections, FacultySection } from "./sections";

export interface EditionLink {
  edition: string;
  label: string;
  dateLabel: string;
  href: string;
}

export function MasterclassDetail({
  offer,
  others,
  editions = [],
}: {
  offer: MasterclassOffer;
  others: MasterclassOffer[];
  /** Other editions of the same masterclass (shown when there is more than one). */
  editions?: EditionLink[];
}) {
  const w = offer.workshop;
  const c = getMasterclassContent(w);
  const teachers = teachersOf(w.teacherSlugs);

  return (
    <>
      <PageHeader
        back={{ href: "/masterclass", label: "Tutte le masterclass" }}
        eyebrow={masterclassDomain(w)}
        title={w.title}
        lead={c.hook}
        actions={
          teachers.length > 0 ? (
            <ul className="flex flex-wrap gap-2">
              {teachers.map((t) => (
                <li key={t.slug}>
                  <Link
                    href={`/docenti/${t.slug}`}
                    className="flex items-center gap-2.5 rounded-full bg-v27-surface py-1.5 pl-1.5 pr-4 text-sm font-medium shadow-v27-ring transition-colors hover:bg-v27-peach"
                  >
                    {t.image_url && (
                      <Image
                        src={t.image_url}
                        alt=""
                        width={36}
                        height={36}
                        className="size-9 rounded-full object-cover object-[center_18%]"
                      />
                    )}
                    {t.name}
                  </Link>
                </li>
              ))}
            </ul>
          ) : undefined
        }
        aside={<BuyCard offer={offer} />}
      />

      {editions.length > 1 && (
        <nav
          aria-label="Edizioni"
          className="mt-6 flex flex-wrap items-center gap-2"
        >
          <span className="text-sm font-medium text-v27-muted">Edizioni:</span>
          {editions.map((e) => (
            <Link
              key={e.edition}
              href={e.href}
              aria-current={e.edition === offer.edition ? "page" : undefined}
              className={
                e.edition === offer.edition
                  ? "inline-flex h-10 items-center gap-2 rounded-full bg-v27-ink px-4 text-sm font-medium text-white"
                  : "inline-flex h-10 items-center gap-2 rounded-full bg-v27-surface px-4 text-sm font-medium shadow-v27-ring transition-colors hover:bg-v27-peach"
              }
            >
              {e.label}
              <span className="opacity-70">· {e.dateLabel}</span>
            </Link>
          ))}
        </nav>
      )}

      <FacultySection c={c} teachers={teachers} />
      <ContentSections c={c} />

      <CtaBand
        title={offer.donation ? `${w.title}.` : "Riserva il tuo posto."}
        text={c.finalHook}
      >
        {offer.buyable && offer.product ? (
          <PackBuyButton
            packSlug={offer.product.slug}
            edition={offer.edition}
            label="Acquista ora"
            closed={false}
          />
        ) : (
          <ButtonLink
            href={w.international ? interestHref(w.title) : "/pack"}
            variant="orange"
          >
            {w.international ? "Lascia il tuo interesse" : "Confronta i pack"}{" "}
            <ArrowRight {...ICON} />
          </ButtonLink>
        )}
      </CtaBand>

      {others.length > 0 && (
        <Section id="altre" labelledBy="altre-t">
          <Reveal>
            <SectionHead id="altre-t" title="Altre masterclass." />
          </Reveal>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {others.slice(0, 3).map((o) => (
              <li key={`${o.workshop.slug}-${o.edition}`}>
                <MasterclassCard offer={o} />
              </li>
            ))}
          </ul>
          {others.length > 3 && (
            <div className="mt-8 flex justify-center">
              <ButtonLink href="/masterclass#tutti-i-master" variant="white">
                Tutte le masterclass <ArrowRight {...ICON} />
              </ButtonLink>
            </div>
          )}
        </Section>
      )}
    </>
  );
}
