import Link from "next/link";
import { ArrowRight, ChevronDown, Minus, Plus } from "lucide-react";
import { COURSES } from "@/lib/constants/courses";
import { EDITION, type Cohort } from "@/lib/constants/edition";
import { cn } from "@/lib/utils";
import { ButtonLink, display, ICON, Mark, SectionHead, Tag } from "../ui";
import { Reveal } from "../reveal";
import { ScrollOpen } from "./scroll-open";
import s from "../v27.module.css";
import { FAQ, PATH } from "./content";

const ROMAN = ["I", "II", "III"];

export function Curriculum({ cohort = EDITION }: { cohort?: Cohort }) {
  const blocks = COURSES.filter((c) => c.type === "block").sort(
    (a, b) => a.sortOrder - b.sortOrder,
  );

  return (
    <section
      id="percorso"
      aria-labelledby="percorso-title"
      className="scroll-mt-24 pt-20 lg:pt-[110px]"
    >
      <div className="grid items-start gap-10 lg:grid-cols-[340px_1fr]">
        <Reveal className="rounded-v27-card bg-v27-surface p-7 shadow-v27-ring lg:sticky lg:top-24">
          <Tag>
            {PATH.label} — {cohort.label}
          </Tag>
          <h2
            id="percorso-title"
            className={display("mb-3.5 mt-4 text-[44px]")}
          >
            {PATH.title}
          </h2>
          <p className="text-sm leading-relaxed text-v27-muted">{PATH.intro}</p>
          <dl className="my-[22px] grid grid-cols-3 gap-2">
            {PATH.stats.map((st) => (
              <div
                key={st.unit}
                className="flex flex-col-reverse rounded-[14px] bg-v27-canvas p-3 text-center"
              >
                <dt className="text-xs text-v27-muted">{st.unit}</dt>
                <dd className="font-grotesk text-[26px] font-semibold">
                  {st.value}
                </dd>
              </div>
            ))}
          </dl>
          <ul className="grid gap-2">
            {blocks.map((b, i) => (
              <li
                key={b.slug}
                className="flex justify-between rounded-xl bg-v27-canvas px-3 py-2.5 text-[13px]"
              >
                <b className="font-medium">
                  {ROMAN[i]} · {b.blockName}
                </b>
                <span className="text-v27-muted">{cohort.seasons[b.slug]}</span>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal>
          <ScrollOpen className="grid gap-4">
            {blocks.map((b, i) => (
              <details
                key={b.slug}
                className={cn(
                  s.accordion,
                  "group overflow-hidden rounded-v27-card bg-v27-surface shadow-v27-ring",
                )}
              >
                <summary className="grid cursor-pointer list-none grid-cols-[52px_1fr_auto] items-center gap-[18px] p-4 lg:grid-cols-[64px_1fr_auto] lg:px-6 lg:py-5 [&::-webkit-details-marker]:hidden">
                  <span
                    className={cn(
                      s.badge,
                      "grid h-[52px] w-[52px] place-items-center rounded-v27-tile font-grotesk text-[22px] font-semibold lg:h-16 lg:w-16",
                    )}
                  >
                    {ROMAN[i]}
                  </span>
                  <div>
                    <h3 className="font-grotesk text-[26px] font-semibold tracking-[-0.02em]">
                      {b.blockName}
                    </h3>
                    <div className="mt-0.5 text-[13px] text-v27-muted">
                      {b.area} · {PATH.taglines[b.slug]} ·{" "}
                      {cohort.seasons[b.slug]}
                    </div>
                  </div>
                  <span
                    aria-hidden
                    className="grid h-9 w-9 place-items-center rounded-full bg-v27-canvas transition-transform duration-300 group-open:rotate-180"
                  >
                    <ChevronDown size={16} strokeWidth={2.5} />
                  </span>
                </summary>
                <div
                  className={cn(
                    s.accordionBody,
                    "px-[18px] pb-5 lg:pb-6 lg:pl-[106px] lg:pr-6",
                  )}
                >
                  <p className="mb-3.5 text-[15px]">{b.objective}</p>
                  <ol className={cn(s.lessons, "grid gap-2")}>
                    {b.curriculum.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-3 rounded-xl bg-v27-canvas px-3.5 py-3 text-sm"
                      >
                        {item}
                      </li>
                    ))}
                  </ol>
                  <Link
                    href={`/percorso/${b.slug}`}
                    className="group/cta mt-3.5 inline-flex items-center gap-1.5 border-b-2 border-v27-orange text-sm font-medium"
                  >
                    {PATH.cta}
                    <ArrowRight
                      size={15}
                      strokeWidth={2.25}
                      className="transition-transform group-hover/cta:translate-x-0.5"
                    />
                  </Link>
                </div>
              </details>
            ))}
          </ScrollOpen>
        </Reveal>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className="scroll-mt-24 pt-20 lg:pt-[110px]"
    >
      <Reveal>
        <SectionHead
          id="faq-title"
          title={
            <>
              {FAQ.titleA} <Mark>{FAQ.titleB}</Mark>
            </>
          }
          aside={FAQ.intro}
        />
      </Reveal>
      <Reveal className="grid items-start gap-3.5 lg:grid-cols-2">
        {FAQ.list.map(({ q, a }) => (
          <details
            key={q}
            className="group rounded-v27-tile bg-v27-surface shadow-v27-ring"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-[22px] py-5 text-[15px] font-medium [&::-webkit-details-marker]:hidden">
              {q}
              <span
                aria-hidden
                className="grid h-[30px] w-[30px] flex-none place-items-center rounded-[10px] bg-v27-peach transition-colors group-open:bg-v27-orange"
              >
                <Plus
                  size={16}
                  strokeWidth={2.5}
                  className="group-open:hidden"
                />
                <Minus
                  size={16}
                  strokeWidth={2.5}
                  className="hidden group-open:block"
                />
              </span>
            </summary>
            <p className="px-[22px] pb-[22px] text-sm leading-[1.7] text-v27-muted">
              {a}
            </p>
          </details>
        ))}
      </Reveal>
      <div className="mt-[30px] flex justify-center">
        <ButtonLink href={`mailto:${FAQ.email}`} variant="white">
          {FAQ.email} <ArrowRight {...ICON} />
        </ButtonLink>
      </div>
    </section>
  );
}
