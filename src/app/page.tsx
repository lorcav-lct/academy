import { CONTAINER } from "@/components/v27/ui";
import { Hero } from "@/components/v27/home/hero";
import { AccountBand } from "@/components/v27/home/account-band";
import { SectorCompare } from "@/components/v27/home/sector-compare";
import { Certs, CohortBanner } from "@/components/v27/home/certs-cohort";
import { Mentors, Packs } from "@/components/v27/home/mentors-packs";
import { StoriesSection } from "@/components/v27/home/stories-section";
import { Curriculum, Faq } from "@/components/v27/home/curriculum-faq";

// Pack prices come from the admin catalog: refreshed every 5 minutes (and on
// every catalog save, see /api/admin/catalog).
export const revalidate = 300;

/** Home — Academy 2027 redesign (design/home-2027/03-edtech.html). Cohort-agnostic. */
export default function HomePage() {
  return (
    <div data-design="v27" className="text-v27-ink">
      <Hero />
      <div className={CONTAINER}>
        <SectorCompare />
        <StoriesSection />
        <AccountBand>
          <CohortBanner attached />
        </AccountBand>
        <Certs />
        <Mentors />
        <Packs />
        <Curriculum />
        <Faq />
      </div>
    </div>
  );
}
