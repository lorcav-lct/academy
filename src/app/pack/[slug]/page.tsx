import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBundles } from "@/lib/constants/packs";
import { loadPackOffer } from "@/lib/packs/offer";
import { MetaViewContent } from "@/components/analytics/meta-view-content";
import { PackDetail } from "@/components/v27/packs/pack-detail";
import { PACK_DETAIL } from "@/components/v27/packs/content";
import { CONTAINER } from "@/components/v27/ui";

// Deadlines, promos and masterclass visibility change from the admin.
export const dynamic = "force-dynamic";
export const dynamicParams = false;

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ edizione?: string }>;
}

export function generateStaticParams() {
  return getBundles().map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const pack = getBundles().find((b) => b.slug === slug);
  if (!pack) return {};
  return {
    title: `Pack ${pack.name} — ${pack.subtitle}`,
    description:
      `${PACK_DETAIL[slug]?.headline ?? ""} ${pack.subtitle}.`.trim(),
    alternates: { canonical: `/pack/${slug}` },
  };
}

export default async function PackDetailPage({
  params,
  searchParams,
}: PageProps) {
  const { slug } = await params;
  const pack = getBundles().find((b) => b.slug === slug);
  if (!pack || !PACK_DETAIL[slug]) notFound();
  const offer = await loadPackOffer((await searchParams).edizione);

  return (
    <div data-design="v27" className="text-v27-ink">
      <MetaViewContent
        contentId={pack.slug}
        contentName={`Pack ${pack.name}`}
        value={offer.pricing[pack.slug].final / 100}
      />
      <div className={`${CONTAINER} pb-24`}>
        <PackDetail pack={pack} offer={offer} />
      </div>
    </div>
  );
}
