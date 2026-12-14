import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WORKSHOPS, getWorkshopBySlug } from "@/lib/constants/workshops";
import { isKnownEdition, LEGACY_EDITION } from "@/lib/catalog/catalog";
import { getCatalog } from "@/lib/catalog/server";
import {
  listedEditions,
  loadListedMasterclassOffers,
  loadMasterclassOffer,
  type MasterclassOffer,
} from "@/lib/masterclass/offer";
import { MetaViewContent } from "@/components/analytics/meta-view-content";
import { MasterclassDetail } from "@/components/v27/masterclass/detail";
import { CONTAINER } from "@/components/v27/ui";

// Promo price, catalog state and date status are computed per request.
export const dynamic = "force-dynamic";

interface MasterclassPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ edizione?: string }>;
}

export function generateStaticParams() {
  return WORKSHOPS.map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({
  params,
}: MasterclassPageProps): Promise<Metadata> {
  const { slug } = await params;
  const workshop = getWorkshopBySlug(slug);
  if (!workshop) return {};

  return {
    title: workshop.title,
    description: workshop.focus,
    // One canonical page per masterclass, whatever the edition shown.
    alternates: { canonical: `/masterclass/${slug}` },
    robots: workshop.hidden
      ? { index: false, follow: false }
      : { index: true, follow: true },
  };
}

/** Default edition: the first one still to come (or on sale), else the latest. */
function defaultOffer(offers: MasterclassOffer[]): MasterclassOffer | undefined {
  return (
    offers.find((o) => o.buyable) ??
    offers.find((o) => o.status === "upcoming" || o.status === "live") ??
    offers.at(-1)
  );
}

export default async function MasterclassPage({
  params,
  searchParams,
}: MasterclassPageProps) {
  const { slug } = await params;
  const { edizione } = await searchParams;
  const workshop = getWorkshopBySlug(slug);
  if (!workshop) notFound();

  const catalog = await getCatalog();
  const editions = listedEditions(catalog, slug);
  const editionOffers = await Promise.all(
    editions.map((e) => loadMasterclassOffer(workshop, catalog, e)),
  );
  // Direct URL to an unlisted edition (or a hidden product) still works.
  const offer =
    (isKnownEdition(edizione)
      ? (editionOffers.find((o) => o.edition === edizione) ??
        (await loadMasterclassOffer(workshop, catalog, edizione)))
      : defaultOffer(editionOffers)) ??
    (await loadMasterclassOffer(workshop, catalog, LEGACY_EDITION));

  // "Altre masterclass": only public entries of the same line
  // (Pro↔Pro, International↔International), never hidden ones.
  const others = (
    await loadListedMasterclassOffers(catalog, {
      international: !!workshop.international,
    })
  ).filter(
    (o, i, all) =>
      o.workshop.slug !== slug &&
      !o.workshop.hidden &&
      // One card per masterclass: its most relevant edition (list is sorted).
      all.findIndex((x) => x.workshop.slug === o.workshop.slug) === i,
  );

  return (
    <div data-design="v27" className="text-v27-ink">
      <MetaViewContent
        contentId={slug}
        contentName={workshop.title}
        value={offer.pricing ? offer.pricing.final / 100 : undefined}
      />
      <div className={`${CONTAINER} pb-24`}>
        <MasterclassDetail
          offer={offer}
          others={others}
          editions={editionOffers.map((o) => ({
            edition: o.edition,
            label: o.editionLabel,
            dateLabel: o.dateLabel,
            // Explicit edition: the bare URL shows the default one.
            href: `/masterclass/${slug}?edizione=${o.edition}`,
          }))}
        />
      </div>
    </div>
  );
}
