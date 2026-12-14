import type { Metadata } from "next";
import { FIPE_COURSE_TITLE } from "@/lib/constants/fipe-program";
import { getProductBySlug } from "@/lib/constants/packs";
import { EDITION } from "@/lib/constants/edition";
import { getCatalog } from "@/lib/catalog/server";
import {
  editionLabel,
  productForEdition,
  resolveSaleEdition,
} from "@/lib/catalog/catalog";
import { getActivePromoForProduct } from "@/lib/promos/server";
import { computePromoPricing } from "@/lib/promos/types";
import { MetaViewContent } from "@/components/analytics/meta-view-content";
import { FipeDetail } from "@/components/v27/percorso/fipe-detail";
import { CONTAINER } from "@/components/v27/ui";

// Promo and catalog state are read per request (admin-managed).
export const dynamic = "force-dynamic";

const FIPE_SLUG = "fipe-personal-trainer";

export const metadata: Metadata = {
  title: `${FIPE_COURSE_TITLE} — Lacertosus Academy`,
  description:
    "Programma ufficiale FIPE: Istruttore Sala Pesi e Pesistica · Personal Trainer I Livello. 3 weekend, 16 ore di teoria, 24 ore di pratica, esame finale. Incluso nei pack Pro ed Elite.",
};

export default async function FipePersonalTrainerPage() {
  const catalog = await getCatalog();
  const product = getProductBySlug(FIPE_SLUG);
  const saleEdition = product ? resolveSaleEdition(catalog, product) : null;
  const edition = saleEdition ?? EDITION.number;
  const originalCents = product
    ? productForEdition(catalog, product, edition).priceCents
    : 79000;
  const promo = await getActivePromoForProduct(FIPE_SLUG);
  const pricing = promo ? computePromoPricing(promo, originalCents) : null;
  const hasDiscount = !!pricing && pricing.discount > 0;
  const finalCents = hasDiscount && pricing ? pricing.final : originalCents;

  return (
    <div data-design="v27" className="text-v27-ink">
      <MetaViewContent
        contentId={FIPE_SLUG}
        contentName={FIPE_COURSE_TITLE}
        value={finalCents / 100}
      />
      <div className={`${CONTAINER} pb-24`}>
        <FipeDetail
          sale={{
            edition,
            label: editionLabel(edition),
            onSale: saleEdition !== null,
          }}
          pricing={{
            original: originalCents,
            final: finalCents,
            promoName: hasDiscount ? promo?.name : undefined,
            promoSubtitle: hasDiscount ? promo?.subtitle : undefined,
          }}
        />
      </div>
    </div>
  );
}
