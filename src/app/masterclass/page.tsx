import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getMasterclassSalesMode } from "@/lib/settings/sales-mode";
import { getCatalog } from "@/lib/catalog/server";
import {
  bundleSaleEditions,
  packMasterclasses,
} from "@/lib/catalog/catalog";
import { EDITION } from "@/lib/constants/edition";
import { loadListedMasterclassOffers } from "@/lib/masterclass/offer";
import { CtaBand, PageHeader, Section } from "@/components/v27/page-blocks";
import { Reveal } from "@/components/v27/reveal";
import { HashLink } from "@/components/v27/scroll";
import {
  ButtonLink,
  CONTAINER,
  ICON,
  Mark,
  SectionHead,
} from "@/components/v27/ui";
import { MC_PAGE } from "@/components/v27/masterclass/content";
import {
  InternationalSection,
  MasterclassGrid,
  MethodSection,
  PromoStrip,
} from "@/components/v27/masterclass/overview";

// Catalog, sales mode and promos change from the admin.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Masterclass Specialistici",
  description:
    "Masterclass specialistici in presenza con professionisti del settore: Functional & Bulgarian, Strength, Calcio, Pallavolo, Tennis, Triathlon, Nuoto.",
};

const PILL =
  "inline-flex h-10 items-center gap-2 rounded-full bg-v27-surface px-4 text-sm font-medium shadow-v27-ring transition-colors hover:bg-v27-peach focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-v27-orange";

export default async function MasterclassIndexPage() {
  const supabase = await createServerSupabaseClient();
  const [catalog, salesMode] = await Promise.all([
    getCatalog(),
    getMasterclassSalesMode(supabase),
  ]);
  const [offers, intlOffers] = await Promise.all([
    loadListedMasterclassOffers(catalog, { international: false }),
    loadListedMasterclassOffers(catalog, { international: true }),
  ]);
  const workshops = Array.from(
    new Map(offers.map((o) => [o.workshop.slug, o.workshop])).values(),
  );
  const teacherCount = new Set(
    [...offers, ...intlOffers].flatMap((o) => o.workshop.teacherSlugs),
  ).size;
  // Pack choice of the edition currently on sale.
  const packEdition = bundleSaleEditions(catalog).at(-1) ?? EDITION.number;
  const packChoices = packMasterclasses(catalog, packEdition).length;

  return (
    <div data-design="v27" className="text-v27-ink">
      <div className={`${CONTAINER} pb-24`}>
        <PageHeader
          eyebrow={MC_PAGE.eyebrow}
          title={
            <>
              L&apos;élite <Mark>in aula con te.</Mark>
            </>
          }
          lead={MC_PAGE.lead}
          actions={
            <>
              <ButtonLink href="#tutti-i-master" variant="ink">
                Vedi le masterclass
              </ButtonLink>
              <ButtonLink href="/pack" variant="white">
                Includile nel pack
              </ButtonLink>
            </>
          }
          facts={[
            { value: String(workshops.length), unit: "Specializzazioni" },
            { value: String(teacherCount), unit: "Professionisti" },
            { value: "1-2", unit: "Giornate intensive" },
            { value: "100%", unit: "In presenza" },
          ]}
        />

        {salesMode && <PromoStrip offers={offers} />}

        <Section id="tutti-i-master" labelledBy="tutti-t">
          <Reveal>
            <SectionHead
              id="tutti-t"
              title={
                <>
                  {/* TODO(copy) */}
                  Scegli la tua <Mark>verticale.</Mark>
                </>
              }
              aside={
                intlOffers.length > 0 ? (
                  <nav
                    aria-label="Categorie masterclass"
                    className="flex flex-wrap gap-2"
                  >
                    <HashLink href="#tutti-i-master" className={PILL}>
                      Masterclass · {offers.length}
                    </HashLink>
                    <HashLink
                      href="#masterclass-international"
                      className={PILL}
                    >
                      International · {intlOffers.length}
                    </HashLink>
                  </nav>
                ) : undefined
              }
            />
          </Reveal>
          <MasterclassGrid offers={offers} />
        </Section>

        <InternationalSection offers={intlOffers} />

        <MethodSection />

        <CtaBand
          title="Includine 2 nel tuo pack."
          text={`Con i pack PRO ed Elite scegli 2 masterclass su ${packChoices}. Una scelta progettata per costruire una verticalità riconoscibile sul mercato.`}
        >
          <ButtonLink href="/pack" variant="orange">
            Confronta i pack <ArrowRight {...ICON} />
          </ButtonLink>
        </CtaBand>
      </div>
    </div>
  );
}
