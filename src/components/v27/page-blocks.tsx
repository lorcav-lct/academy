import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { display, Tag } from "./ui";
import { Reveal } from "./reveal";

export type Fact = { value: string; unit: string };

/**
 * Standard inner-page header: eyebrow, big headline, lead, actions on the
 * left; key facts as flat tiles on the right — the data a visitor needs
 * first, above the fold.
 */
export function PageHeader({
  eyebrow,
  title,
  lead,
  actions,
  facts,
  back,
  aside,
}: {
  eyebrow: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  actions?: ReactNode;
  facts?: Fact[];
  back?: { href: string; label: string };
  /** Replaces the facts grid on the right (e.g. a price card). */
  aside?: ReactNode;
}) {
  return (
    <header className="grid gap-8 pt-8 lg:grid-cols-[1.35fr_1fr] lg:items-end lg:gap-12 lg:pt-12">
      <div>
        {back && (
          <Link
            href={back.href}
            className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-v27-muted transition-colors hover:text-v27-ink"
          >
            <ArrowLeft size={15} strokeWidth={2.25} aria-hidden /> {back.label}
          </Link>
        )}
        <div>
          <Tag>{eyebrow}</Tag>
        </div>
        <h1
          className={display(
            "mt-4 max-w-[15ch] text-[clamp(38px,5.6vw,80px)] [text-wrap:balance]",
          )}
        >
          {title}
        </h1>
        {lead && (
          <p className="mt-6 max-w-[54ch] text-[17px] leading-relaxed text-v27-muted">
            {lead}
          </p>
        )}
        {actions && <div className="mt-7 flex flex-wrap gap-3">{actions}</div>}
      </div>
      {aside ??
        (facts && (
          <dl className="grid grid-cols-2 gap-3">
            {facts.map((f) => (
              <div
                key={f.unit}
                className="flex flex-col-reverse rounded-v27-tile bg-v27-surface p-5 shadow-v27-ring"
              >
                <dt className="mt-1 text-[13px] text-v27-muted">{f.unit}</dt>
                <dd className="font-grotesk text-[40px] font-semibold leading-none tracking-[-0.03em]">
                  {f.value}
                </dd>
              </div>
            ))}
          </dl>
        ))}
    </header>
  );
}

/** Spacing + heading anchor shared by inner-page sections. */
export function Section({
  id,
  labelledBy,
  className,
  children,
}: {
  id?: string;
  labelledBy?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn("scroll-mt-24 pt-20 lg:pt-[110px]", className)}
    >
      {children}
    </section>
  );
}

/** Closing ink band with one primary action. */
export function CtaBand({
  title,
  text,
  children,
}: {
  title: ReactNode;
  text?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Reveal className="mt-20 lg:mt-[110px]">
      <div className="grid gap-6 rounded-v27-panel bg-v27-ink p-8 text-white sm:p-10 lg:grid-cols-[1fr_auto] lg:items-center lg:p-14">
        <div>
          <h2 className={display("text-[clamp(32px,4vw,52px)]")}>{title}</h2>
          {text && (
            <p className="mt-4 max-w-[56ch] text-[15px] leading-relaxed text-white/70">
              {text}
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-3">{children}</div>
      </div>
    </Reveal>
  );
}

/** Pill-style filter link (server-rendered, no client state). */
export function FilterPill({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? "page" : undefined}
      className={cn(
        "inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-v27-orange",
        active
          ? "bg-v27-ink text-white"
          : "bg-v27-surface text-v27-ink shadow-v27-ring hover:bg-v27-peach",
      )}
    >
      {children}
    </Link>
  );
}

/** Native <details> accordion: no JS, keyboard and find-in-page friendly. */
export function FaqList({
  items,
}: {
  items: readonly { q: string; a: string }[];
}) {
  return (
    <div className="grid gap-2">
      {items.map((f) => (
        <details
          key={f.q}
          className="group rounded-xl bg-v27-surface shadow-v27-ring [&_summary::-webkit-details-marker]:hidden"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-5 py-4 text-[15px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-v27-orange">
            {f.q}
            <span
              aria-hidden
              className="grid size-7 flex-none place-items-center rounded-full bg-v27-peach text-base transition-transform group-open:rotate-45"
            >
              +
            </span>
          </summary>
          <p className="px-5 pb-5 text-[15px] leading-relaxed text-v27-muted">
            {f.a}
          </p>
        </details>
      ))}
    </div>
  );
}
