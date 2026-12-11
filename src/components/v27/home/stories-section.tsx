import {
  STUDENT_STORIES,
  type StudentStory,
} from "@/lib/constants/student-stories";
import { COHORTS } from "@/lib/constants/edition";
import { Mark, SectionHead } from "../ui";
import { Reveal } from "../reveal";
import { StoriesRail } from "./stories-rail";

/** Presentation video, reused only to preview the layout off production. */
const PREVIEW_PLAYBACK_ID = "czjfcHxFBiCTiw8gH9nw8Cx7fU02XPsRIgG6P4j00012cE";
const PREVIEW_SLOTS = 6;

/** Same live/test signal used by resolveStripePriceId (server-side only). */
function isLiveSite() {
  return process.env.STRIPE_SECRET_KEY?.startsWith("sk_live_") === true;
}

function previewStories(): StudentStory[] {
  const cohort = COHORTS[0].number;
  return Array.from({ length: PREVIEW_SLOTS }, (_, i) => ({
    id: `preview-${i + 1}`,
    name: `Studente ${i + 1}`,
    role: `Cohort ${cohort} · video in arrivo`,
    cohort,
    quote: "Anteprima: qui comparirà il feedback dello studente.",
    muxPlaybackId: PREVIEW_PLAYBACK_ID,
    posterTime: 2 + i * 3,
  }));
}

export function StoriesSection() {
  const isPreview = STUDENT_STORIES.length === 0;
  if (isPreview && isLiveSite()) return null;
  const stories = isPreview ? previewStories() : STUDENT_STORIES;

  return (
    <section
      id="storie"
      aria-labelledby="storie-title"
      className="scroll-mt-24 pt-20 lg:pt-[110px]"
    >
      <Reveal>
        <SectionHead
          id="storie-title"
          title={
            <>
              Parola agli <Mark>studenti.</Mark>
            </>
          }
          aside="Chi ha vissuto l'Academy lo racconta in prima persona. Tocca una storia per guardarla."
        />
      </Reveal>
      <Reveal>
        <StoriesRail stories={stories} preview={isPreview} />
      </Reveal>
    </section>
  );
}
