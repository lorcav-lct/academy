import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  WORKSHOPS,
  PUBLIC_WORKSHOPS,
  getWorkshopBySlug,
} from "@/lib/constants/workshops";
import {
  loadMasterclassOffer,
  loadMasterclassOffers,
} from "@/lib/masterclass/offer";
import { MetaViewContent } from "@/components/analytics/meta-view-content";
import { MasterclassDetail } from "@/components/v27/masterclass/detail";
import { CONTAINER } from "@/components/v27/ui";

// Promo price and date status are computed per request.
export const dynamic = "force-dynamic";

interface MasterclassPageProps {
  params: Promise<{ slug: string }>;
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
    robots: workshop.hidden
      ? { index: false, follow: false }
      : { index: true, follow: true },
  };
}

export default async function MasterclassPage({
  params,
}: MasterclassPageProps) {
  const { slug } = await params;
  const workshop = getWorkshopBySlug(slug);
  if (!workshop) notFound();

  // "Altre masterclass": only public entries of the same line
  // (Pro↔Pro, International↔International), never hidden ones.
  const [offer, others] = await Promise.all([
    loadMasterclassOffer(workshop),
    loadMasterclassOffers(
      PUBLIC_WORKSHOPS.filter(
        (w) =>
          w.slug !== slug && !!w.international === !!workshop.international,
      ),
    ),
  ]);

  return (
    <div data-design="v27" className="text-v27-ink">
      <MetaViewContent
        contentId={slug}
        contentName={workshop.title}
        value={offer.pricing ? offer.pricing.final / 100 : undefined}
      />
      <div className={`${CONTAINER} pb-24`}>
        <MasterclassDetail offer={offer} others={others} />
      </div>
    </div>
  );
}
