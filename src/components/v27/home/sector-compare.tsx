import { ArrowRight, Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { ButtonLink, ICON, Mark, SectionHead, Tag } from "../ui";
import { Reveal } from "../reveal";
import { HERO, SECTOR } from "./content";
import { VideoDialog } from "./video-dialog";

export function SectorCompare() {
  return (
    <section
      id="perche"
      aria-labelledby="perche-title"
      className="scroll-mt-24 pt-20 lg:pt-[110px]"
    >
      <Reveal>
        <SectionHead
          id="perche-title"
          title={
            <>
              {SECTOR.titleA} <Mark>{SECTOR.titleB}</Mark>
            </>
          }
        />
      </Reveal>
      <Reveal className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-v27-card bg-v27-surface p-6 shadow-v27-ring lg:p-[34px]">
          <h3 className="mb-[18px] flex items-center gap-2 text-sm font-medium">
            <Tag>{SECTOR.label}</Tag> {SECTOR.problemsLabel}
          </h3>
          <ul className="grid gap-2.5">
            {SECTOR.problems.map((p) => (
              <li
                key={p}
                className="flex items-center gap-3 rounded-[14px] bg-v27-canvas px-4 py-3.5 text-[15px] text-v27-muted"
              >
                <i
                  aria-hidden
                  className="grid h-[26px] w-[26px] flex-none place-items-center rounded-lg bg-v27-surface not-italic text-v27-ink"
                >
                  <X size={14} strokeWidth={2.5} />
                </i>
                {p}
              </li>
            ))}
          </ul>
        </div>
        <div
          className={cn(
            "flex flex-col justify-between gap-[30px] rounded-v27-card bg-v27-ink p-6 text-white lg:p-[34px]",
          )}
        >
          <Tag variant="orange" className="self-start">
            <Check size={14} strokeWidth={3} /> {SECTOR.answerLabel}
          </Tag>
          <p className="font-grotesk text-[clamp(28px,2.8vw,40px)] font-semibold leading-[1.1] tracking-[-0.02em]">
            {SECTOR.answerA}{" "}
            <em className="not-italic text-v27-orange">{SECTOR.answerB}</em>
          </p>
          <div className="flex flex-wrap gap-2.5">
            <ButtonLink href="#pack" variant="orange">
              {HERO.ctaPrimary} <ArrowRight {...ICON} />
            </ButtonLink>
            <VideoDialog label={SECTOR.video} />
          </div>
        </div>
      </Reveal>
    </section>
  );
}
