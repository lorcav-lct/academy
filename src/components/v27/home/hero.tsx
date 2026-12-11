import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BicepsFlexed,
  Dumbbell,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ButtonLink, CONTAINER, display, Dot, ICON, Mark, Tag } from "../ui";
import s from "../v27.module.css";
import { HERO, HERO_CARDS } from "./content";

/** Slide from the current home slider: the training floor with the lit sign. */
const HERO_PHOTO = "/hero-academy-2027.webp";

/** Flat ink shortcut tile; orange ring on hover. */
function ShortcutTile({
  href,
  label,
  sub,
  Icon,
}: {
  href: string;
  label: string;
  sub: string;
  Icon: LucideIcon;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group relative flex h-[150px] flex-col overflow-hidden rounded-v27-card bg-v27-ink p-4 text-white ring-1 ring-inset ring-white/10 transition duration-300 hover:-translate-y-1 hover:ring-v27-orange focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-v27-orange sm:h-[176px] sm:p-5 xl:w-[220px]",
      )}
    >
      <span className="flex items-start justify-between gap-2">
        <span>
          <b className="block text-base font-semibold leading-tight">
            {label}
          </b>
          <small className="mt-0.5 block text-xs text-white/75">{sub}</small>
        </span>
        <span className="grid h-8 w-8 flex-none place-items-center rounded-full bg-white/10 transition duration-300 group-hover:rotate-45 group-hover:bg-v27-orange group-hover:text-v27-ink">
          <ArrowUpRight size={16} strokeWidth={2.25} />
        </span>
      </span>
      <Icon
        size={96}
        strokeWidth={1.3}
        className="absolute -bottom-4 -right-3 text-v27-orange transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110"
      />
    </Link>
  );
}

/**
 * Full-screen, full-bleed photo hero (SurfGlide-style): the nav floats over
 * it, copy bottom-left with the single CTA, two flat shortcut cards right.
 */
export function Hero() {
  const { path, masterclass } = HERO_CARDS;
  return (
    <header
      data-nav-overlay
      className="relative isolate -mt-16 flex min-h-[max(640px,100svh)] flex-col overflow-hidden bg-v27-ink text-white sm:-mt-[74px] lg:-mt-[82px]"
    >
      <Image
        src={HERO_PHOTO}
        alt={HERO.photoAlt}
        fill
        priority
        sizes="100vw"
        className="-z-20 object-cover object-[64%_center] lg:object-center"
      />
      {/* Scrim: keeps overlaid copy (and the nav) AA-legible whatever the crop. */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(12_12_12/0.6)_0%,transparent_24%),linear-gradient(90deg,rgb(12_12_12/0.78)_0%,rgb(12_12_12/0.45)_42%,rgb(12_12_12/0.05)_75%),linear-gradient(0deg,rgb(12_12_12/0.9)_0%,rgb(12_12_12/0.4)_40%,transparent_65%)]"
      />

      <div
        className={cn(
          CONTAINER,
          "flex flex-1 flex-col px-3 pb-8 pt-[104px] lg:px-5 lg:pb-12 lg:pt-[128px]",
        )}
      >
        <Tag
          className={cn(
            "self-start bg-v27-ink text-white",
          )}
        >
          <Dot />
          {HERO.meta}
        </Tag>

        <div className="mt-auto grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className={s.intro}>
            <h1
              className={display(
                "max-w-[13ch] text-[clamp(46px,6vw,104px)] [text-wrap:balance]",
              )}
            >
              {HERO.titleA} <Mark>{HERO.titleB}</Mark>
            </h1>
            <p className="mt-8 max-w-[44ch] text-[17px] font-medium leading-normal text-white sm:text-[19px]">
              {HERO.mission}{" "}
              <span className="font-normal text-white/60">{HERO.facts}</span>
            </p>
            <ButtonLink href="#pack" variant="orange" className="mt-8">
              {HERO.ctaPrimary} <ArrowRight {...ICON} />
            </ButtonLink>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:flex">
            <ShortcutTile {...path} Icon={BicepsFlexed} />
            <ShortcutTile {...masterclass} Icon={Dumbbell} />
          </div>
        </div>
      </div>
    </header>
  );
}
