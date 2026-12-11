import { Check, Store } from "lucide-react";
import { cn } from "@/lib/utils";
import { Reveal } from "../reveal";
import { display, Mark, SectionHead, Tag } from "../ui";
import s from "../v27.module.css";
import { HUB_COPY, OUTCOMES_COPY } from "./content";

/** Ten outcomes as a numbered two-column checklist: scannable in seconds. */
export function Outcomes() {
  return (
    <section
      aria-labelledby="outcomes-t"
      className="scroll-mt-24 pt-20 lg:pt-[110px]"
    >
      <Reveal>
        <SectionHead
          id="outcomes-t"
          title={
            <>
              {OUTCOMES_COPY.titleA} <Mark>{OUTCOMES_COPY.titleB}</Mark>
            </>
          }
          aside={OUTCOMES_COPY.intro}
        />
      </Reveal>
      <Reveal>
        <ol className="grid gap-3 md:grid-cols-2">
          {OUTCOMES_COPY.list.map((o, i) => (
            <li
              key={o.title}
              className="grid grid-cols-[44px_1fr] items-start gap-4 rounded-v27-tile bg-v27-surface p-4 shadow-v27-ring sm:p-5"
            >
              <span className="grid size-11 place-items-center rounded-xl bg-v27-peach font-grotesk text-base font-semibold text-v27-orange-ink">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span>
                <b className="block text-[15px] font-semibold">{o.title}</b>
                <span className="mt-0.5 block text-sm leading-relaxed text-v27-muted">
                  {o.desc}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </Reveal>
    </section>
  );
}

/** Training Hub opportunity: ink panel, 5 features, 2 formats. */
export function TrainingHub() {
  return (
    <section
      aria-labelledby="hub-t"
      className="scroll-mt-24 pt-20 lg:pt-[110px]"
    >
      <Reveal>
        <div className="rounded-v27-panel bg-v27-ink p-7 text-white sm:p-10 lg:p-14">
          <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:items-end">
            <div>
              <Tag className="bg-white/10 text-white">
                <Store size={13} strokeWidth={2.25} aria-hidden />{" "}
                {HUB_COPY.eyebrow}
              </Tag>
              <h2
                id="hub-t"
                className={display("mt-4 text-[clamp(36px,4.6vw,64px)]")}
              >
                {HUB_COPY.titleA} <Mark>{HUB_COPY.titleB}</Mark>
              </h2>
              <p className="mt-4 font-grotesk text-xl font-semibold text-v27-orange">
                {HUB_COPY.claim}
              </p>
            </div>
            <p className="max-w-[52ch] text-[15px] leading-relaxed text-white/70">
              {HUB_COPY.text}
            </p>
          </div>

          <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {HUB_COPY.features.map((f) => (
              <li
                key={f.title}
                className="rounded-v27-tile bg-white/[0.06] p-5 ring-1 ring-inset ring-white/10"
              >
                <span
                  aria-hidden
                  className={cn(
                    s.badge,
                    "grid size-9 place-items-center rounded-xl",
                  )}
                >
                  <Check size={16} strokeWidth={2.75} />
                </span>
                <b className="mt-4 block text-[15px] font-semibold leading-snug">
                  {f.title}
                </b>
                <span className="mt-1.5 block text-[13px] leading-relaxed text-white/65">
                  {f.desc}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {HUB_COPY.models.map((m) => (
              <div
                key={m.label}
                className="flex items-center gap-5 rounded-v27-tile bg-white p-5 text-v27-ink"
              >
                <span className="font-grotesk text-[34px] font-semibold leading-none tracking-[-0.03em] text-v27-orange-ink">
                  {m.size}
                </span>
                <span>
                  <b className="block text-[15px] font-semibold">{m.label}</b>
                  <span className="block text-[13px] leading-relaxed text-v27-muted">
                    {m.desc}
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
