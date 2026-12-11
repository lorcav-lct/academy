import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import s from "./v27.module.css";
import { HashLink } from "./scroll";

/** Icon preset (lucide-react): inline icons in buttons and text. */
export const ICON = { size: 18, strokeWidth: 2.25 } as const;

/** Live status dot (pulses unless reduced motion) — replaces "●" glyphs. */
export function Dot({ className }: { className?: string }) {
  return (
    <span aria-hidden className="relative flex size-2 flex-none">
      <span
        className={cn(
          "absolute inset-0 rounded-full bg-v27-orange opacity-60 motion-safe:animate-ping",
          className,
        )}
      />
      <span
        className={cn("relative size-2 rounded-full bg-v27-orange", className)}
      />
    </span>
  );
}

export const CONTAINER =
  "mx-auto w-[min(1440px,100%_-_32px)] sm:w-[min(1440px,100%_-_64px)]";

/** Sticky nav heights — the home hero slides under the nav by this much. */
export const NAV_H = "h-16 sm:h-[74px] lg:h-[82px]";

/**
 * Display headline classes (Archivo 600 — titles never above 600, client rule). `leading-none` goes
 * last: tailwind-merge drops line-height when a font-size class follows it.
 */
export function display(...classes: string[]) {
  return cn(
    "font-grotesk font-semibold tracking-[-0.035em]",
    ...classes,
    "leading-none",
  );
}

const BTN_BASE =
  "inline-flex items-center justify-center gap-2.5 h-[52px] px-6 rounded-v27-btn text-[15px] font-medium transition-[color,background-color,box-shadow,transform] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-v27-orange";

const BTN_VARIANTS = {
  /** Primary CTA — orange lens pill: tone-on-tone, rim light, soft drop. */
  orange: cn(s.lensOrange, "bg-v27-orange text-v27-ink"),
  /** Secondary strong CTA — ink lens pill. */
  ink: cn(s.lensInk, "bg-v27-ink text-white"),
  /** Light lens pill for cream/white surfaces. */
  white: cn(s.lensLight, "bg-white text-v27-ink"),
  /** Flat outline for dark surfaces and photos. */
  ghost: "bg-white/10 text-white ring-1 ring-inset ring-white/30 hover:bg-white/20",
} as const;

export type ButtonVariant = keyof typeof BTN_VARIANTS;

export function buttonClass(variant: ButtonVariant, className?: string) {
  return cn(BTN_BASE, BTN_VARIANTS[variant], className);
}

export function ButtonLink({
  href,
  variant,
  className,
  children,
}: {
  href: string;
  variant: ButtonVariant;
  className?: string;
  children: ReactNode;
}) {
  if (href.startsWith("#")) {
    return (
      <HashLink
        href={href as `#${string}`}
        className={buttonClass(variant, className)}
      >
        {children}
      </HashLink>
    );
  }
  const isExternal = href.startsWith("mailto:") || href.startsWith("http");
  if (isExternal) {
    return (
      <a href={href} className={buttonClass(variant, className)}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={buttonClass(variant, className)}>
      {children}
    </Link>
  );
}

const TAG_VARIANTS = {
  peach: "bg-v27-peach text-v27-ink",
  white: "bg-v27-surface text-v27-ink shadow-v27-ring",
  ink: "bg-v27-ink text-white",
  orange: "bg-v27-orange text-v27-ink",
} as const;

export function Tag({
  variant = "peach",
  className,
  children,
}: {
  variant?: keyof typeof TAG_VARIANTS;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-v27-tag px-3 py-1.5 text-xs font-medium",
        TAG_VARIANTS[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Orange highlighter stroke behind a word. */
export function Mark({ children }: { children: ReactNode }) {
  return <span className={s.mark}>{children}</span>;
}

/** Section header: headline left, supporting copy or action right. */
export function SectionHead({
  title,
  aside,
  id,
}: {
  title: ReactNode;
  aside?: ReactNode;
  id?: string;
}) {
  return (
    <div className="mb-10 flex flex-col items-start gap-[30px] lg:flex-row lg:items-end lg:justify-between">
      <h2
        id={id}
        className={display("max-w-[16ch] text-[clamp(34px,4.2vw,56px)]")}
      >
        {title}
      </h2>
      {typeof aside === "string" ? (
        <p className="max-w-[400px] text-[15px] leading-relaxed text-v27-muted">
          {aside}
        </p>
      ) : (
        aside
      )}
    </div>
  );
}
