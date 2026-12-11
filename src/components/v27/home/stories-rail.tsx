"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { ArrowLeft, ArrowRight, Play } from "lucide-react";
import { muxPoster, type StudentStory } from "@/lib/constants/student-stories";
import { cn } from "@/lib/utils";
import { Dot, ICON, Tag } from "../ui";
import s from "../v27.module.css";

// The viewer (and the Mux player inside it) loads on first tap only.
const StoriesViewer = dynamic(
  () => import("./stories-viewer").then((m) => m.StoriesViewer),
  { ssr: false },
);

const ARROW =
  "grid h-11 w-11 place-items-center rounded-full bg-v27-surface shadow-v27-ring transition hover:shadow-v27-lift focus-visible:outline-2 focus-visible:outline-v27-orange disabled:opacity-40";

export function StoriesRail({
  stories,
  preview,
}: {
  stories: StudentStory[];
  preview: boolean;
}) {
  const railRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState<number | null>(null);

  const scrollBy = (dir: 1 | -1) => {
    const rail = railRef.current;
    if (!rail) return;
    const card = rail.querySelector("li");
    const step = card ? card.getBoundingClientRect().width + 16 : 280;
    rail.scrollBy({ left: dir * step * 2, behavior: "smooth" });
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm text-v27-muted">
          <Dot />
          {stories.length} storie
          {preview && <Tag variant="ink">Anteprima · video segnaposto</Tag>}
        </div>
        <div className="hidden gap-2 sm:flex">
          <button
            type="button"
            className={ARROW}
            onClick={() => scrollBy(-1)}
            aria-label="Storie precedenti"
          >
            <ArrowLeft {...ICON} />
          </button>
          <button
            type="button"
            className={ARROW}
            onClick={() => scrollBy(1)}
            aria-label="Storie successive"
          >
            <ArrowRight {...ICON} />
          </button>
        </div>
      </div>

      <ul
        ref={railRef}
        data-lenis-prevent
        className="-mx-4 -mt-3 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-4 sm:-mx-5 sm:scroll-px-5 sm:px-5 pt-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {stories.map((st, i) => (
          <li
            key={st.id}
            className="w-[64vw] max-w-[260px] flex-none snap-start sm:w-[240px]"
          >
            <button
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Guarda la storia di ${st.name}`}
              className="group relative block aspect-[9/16] w-full overflow-hidden rounded-v27-card bg-v27-ink text-left text-white shadow-[0_0_0_3px_transparent] transition duration-300 hover:-translate-y-1 hover:shadow-[0_0_0_3px_#f09226] focus-visible:shadow-[0_0_0_3px_#f09226] focus-visible:outline-none"
            >
              <Image
                src={muxPoster(st)}
                alt=""
                fill
                sizes="260px"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span
                aria-hidden
                className="absolute inset-0 bg-[linear-gradient(180deg,rgb(0_0_0/0.35)_0%,transparent_30%,transparent_50%,rgb(0_0_0/0.85)_100%)]"
              />
              <span className="absolute left-3 right-3 top-3 flex items-center justify-between">
                <span className="rounded-v27-tag bg-white/15 px-2 py-1 text-[11px] font-medium backdrop-blur">
                  Cohort {st.cohort}
                </span>
                <span
                  aria-hidden
                  className={cn(
                    s.lensOrange,
                    "grid h-10 w-10 place-items-center rounded-full bg-v27-orange text-v27-ink group-hover:scale-110",
                  )}
                >
                  <Play size={15} strokeWidth={0} fill="currentColor" className="ml-0.5" />
                </span>
              </span>
              <span className="absolute inset-x-4 bottom-4 grid gap-1">
                <span className="line-clamp-3 font-grotesk text-lg font-semibold leading-tight tracking-[-0.01em]">
                  “{st.quote}”
                </span>
                <span className="mt-1 text-sm font-semibold">{st.name}</span>
                <span className="text-xs text-white/75">{st.role}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      {active !== null && (
        <StoriesViewer
          stories={stories}
          startIndex={active}
          onClose={() => setActive(null)}
        />
      )}
    </div>
  );
}
