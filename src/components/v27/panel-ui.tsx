import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, type LucideIcon } from "lucide-react";
import { ORDER_STATUS_LABEL } from "@/lib/utils/account";
import { cn } from "@/lib/utils";
import { buttonClass, display, Tag } from "@/components/v27/ui";

/** Page header inside the account area. */
export function AccountHeader({
  eyebrow,
  title,
  lead,
  aside,
}: {
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <Tag>{eyebrow}</Tag>
        <h1 className={display("mt-4 text-[clamp(34px,4.4vw,56px)]")}>
          {title}
        </h1>
        {lead && (
          <p className="mt-3 max-w-[56ch] text-[15px] leading-relaxed text-v27-muted">
            {lead}
          </p>
        )}
      </div>
      {aside}
    </header>
  );
}

/** White card with a title row and optional action. */
export function Panel({
  title,
  action,
  className,
  children,
}: {
  title: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={cn(
        "min-w-0 overflow-hidden rounded-v27-card bg-v27-surface shadow-v27-ring",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3 border-b border-v27-line px-5 py-4 sm:px-6">
        <h2 className="font-grotesk text-lg font-semibold tracking-[-0.01em]">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function PanelLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1.5 text-sm font-semibold text-v27-orange-ink"
    >
      {children} <ArrowRight size={15} strokeWidth={2.25} aria-hidden />
    </Link>
  );
}

export function StatTile({
  icon: Icon,
  label,
  value,
  hint,
  href,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  hint: string;
  href?: string;
}) {
  const body = (
    <>
      <span className="flex items-center justify-between">
        <span className="text-[13px] text-v27-muted">{label}</span>
        <Icon
          size={18}
          strokeWidth={2.25}
          className="text-v27-orange-ink"
          aria-hidden
        />
      </span>
      <span className="mt-3 block font-grotesk text-[34px] font-semibold leading-none tracking-[-0.03em]">
        {value}
      </span>
      <span className="mt-2 block text-xs text-v27-muted">{hint}</span>
    </>
  );
  const cls =
    "block rounded-v27-tile bg-v27-surface p-5 shadow-v27-ring transition";
  return href ? (
    <Link href={href} className={cn(cls, "hover:shadow-v27-lift")}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

const STATUS_CLASS: Record<string, string> = {
  paid: "bg-emerald-50 text-emerald-800",
  pending: "bg-v27-peach text-v27-orange-ink",
  cancelled: "bg-v27-canvas text-v27-muted",
};

export function StatusTag({
  status,
  label,
}: {
  status: string;
  label?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-v27-tag px-2.5 py-1 text-xs font-medium",
        STATUS_CLASS[status] ?? STATUS_CLASS.cancelled,
      )}
    >
      {label ?? ORDER_STATUS_LABEL[status] ?? status}
    </span>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  ctaLabel,
  ctaHref,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  ctaLabel?: string;
  ctaHref?: string;
}) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-v27-peach text-v27-orange-ink">
        <Icon size={26} strokeWidth={2} aria-hidden />
      </span>
      <p className="mt-4 font-grotesk text-lg font-semibold">{title}</p>
      <p className="mt-1 max-w-[40ch] text-sm text-v27-muted">{description}</p>
      {ctaLabel && ctaHref && (
        <Link href={ctaHref} className={buttonClass("ink", "mt-6")}>
          {ctaLabel}
        </Link>
      )}
    </div>
  );
}

export function LoadingState({ label }: { label: string }) {
  return (
    <div
      role="status"
      className="flex min-h-[50vh] items-center justify-center text-sm text-v27-muted motion-safe:animate-pulse"
    >
      {label}
    </div>
  );
}

/** Small pill button used for row actions (pay, tickets…). */
export const pillClass = (tone: "orange" | "ink" | "light" = "light") =>
  cn(
    "inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-[13px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50",
    tone === "orange" && "bg-v27-orange text-v27-ink hover:brightness-105",
    tone === "ink" && "bg-v27-ink text-white",
    tone === "light" && "bg-v27-canvas text-v27-ink hover:bg-v27-peach",
  );

/* ── Back-office primitives (admin) ─────────────────────────── */

export const inputClass =
  "block h-11 w-full min-w-0 rounded-xl bg-v27-canvas px-4 text-[15px] shadow-v27-ring outline-none transition-shadow placeholder:text-v27-muted/70 focus:ring-2 focus:ring-v27-orange disabled:cursor-not-allowed disabled:opacity-60";

export const labelClass = "mb-1.5 block text-sm font-medium";

/** Accessible on/off switch (role="switch"). */
export function Switch({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onChange}
      className={cn(
        "relative inline-flex h-7 w-12 flex-none items-center rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50",
        checked ? "bg-v27-orange" : "bg-v27-line",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "absolute left-1 size-5 rounded-full bg-white shadow transition-transform",
          checked && "translate-x-5",
        )}
      />
    </button>
  );
}

/** Pill filter button with optional count. */
export function ChipButton({
  active,
  onClick,
  count,
  children,
}: {
  active: boolean;
  onClick: () => void;
  count?: number;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex h-10 flex-none items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors",
        active
          ? "bg-v27-ink text-white"
          : "bg-v27-surface shadow-v27-ring hover:bg-v27-peach",
      )}
    >
      {children}
      {count !== undefined && (
        <span
          className={cn(
            "rounded-full px-1.5 text-xs tabular-nums",
            active ? "bg-white/15" : "bg-v27-canvas text-v27-muted",
          )}
        >
          {count}
        </span>
      )}
    </button>
  );
}

const BANNER = {
  error: "bg-red-50 text-red-800",
  warn: "bg-amber-50 text-amber-900",
  info: "bg-v27-peach text-v27-ink",
  success: "bg-emerald-50 text-emerald-900",
} as const;

export function Banner({
  tone,
  children,
  className,
}: {
  tone: keyof typeof BANNER;
  children: ReactNode;
  className?: string;
}) {
  return (
    <p
      role={tone === "error" ? "alert" : undefined}
      className={cn("rounded-xl px-4 py-3 text-sm", BANNER[tone], className)}
    >
      {children}
    </p>
  );
}

/** "← Back" link used by admin sub-pages and full-view forms. */
export function BackLink({
  href,
  onClick,
  children,
}: {
  href?: string;
  onClick?: () => void;
  children: ReactNode;
}) {
  const cls =
    "inline-flex items-center gap-1.5 text-sm font-medium text-v27-muted hover:text-v27-ink";
  return href ? (
    <Link href={href} className={cls}>
      <ArrowLeft size={15} strokeWidth={2.25} aria-hidden /> {children}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={cls}>
      <ArrowLeft size={15} strokeWidth={2.25} aria-hidden /> {children}
    </button>
  );
}
