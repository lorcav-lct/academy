import type { InputHTMLAttributes, ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CircleAlert,
  QrCode,
  Receipt,
  ShoppingBag,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonClass, CONTAINER, display, ICON, Tag } from "../ui";

// TODO(copy) — derived from the legacy lead ("ordini, ticket e check-in").
const PERKS = [
  { icon: Receipt, text: "Ordini, pagamenti e saldo caparra" },
  { icon: QrCode, text: "Ticket QR per l'ingresso in aula" },
  { icon: CalendarDays, text: "Le tue giornate in calendario" },
];

/** Two-column auth layout: ink brand panel + form card. */
export function AuthShell({
  eyebrow,
  title,
  lead,
  checkoutPending,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  lead: ReactNode;
  /** Shows that the purchase continues right after this step. */
  checkoutPending?: boolean;
  children: ReactNode;
}) {
  return (
    <div data-design="v27" className="text-v27-ink">
      <div
        className={`${CONTAINER} grid gap-4 pb-24 pt-8 lg:grid-cols-[1fr_1.1fr] lg:pt-12`}
      >
        <section className="flex flex-col rounded-v27-panel bg-v27-ink p-7 text-white sm:p-10 lg:p-12">
          <div>
            <Tag variant="orange">{eyebrow}</Tag>
          </div>
          <h1 className={display("mt-5 text-[clamp(36px,4.6vw,64px)]")}>
            {title}
          </h1>
          <p className="mt-5 max-w-[46ch] text-[15px] leading-relaxed text-white/70">
            {lead}
          </p>
          <ul className="mt-auto hidden gap-2 pt-10 sm:grid">
            {PERKS.map(({ icon: Icon, text }) => (
              <li
                key={text}
                className="flex items-center gap-3 rounded-xl bg-white/[0.06] px-4 py-3 text-sm"
              >
                <Icon
                  size={18}
                  strokeWidth={2.25}
                  className="flex-none text-v27-orange"
                  aria-hidden
                />
                {text}
              </li>
            ))}
          </ul>
        </section>
        <section className="rounded-v27-panel bg-v27-surface p-7 shadow-v27-ring sm:p-10 lg:p-12">
          {checkoutPending && (
            // TODO(copy)
            <p className="mb-7 flex items-center gap-3 rounded-xl bg-v27-peach px-4 py-3 text-sm">
              <ShoppingBag
                size={18}
                strokeWidth={2.25}
                className="flex-none text-v27-orange-ink"
                aria-hidden
              />
              Subito dopo torni al checkout: la tua scelta è salvata.
            </p>
          )}
          {children}
        </section>
      </div>
    </div>
  );
}

export function Field({
  id,
  label,
  hint,
  ...inputProps
}: {
  id: string;
  label: string;
  hint?: string;
} & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        aria-describedby={hint ? `${id}-hint` : undefined}
        {...inputProps}
        className="block h-[52px] w-full rounded-xl bg-v27-canvas px-4 text-[16px] shadow-v27-ring outline-none transition-shadow placeholder:text-v27-muted/70 focus:ring-2 focus:ring-v27-orange"
      />
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-v27-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

export function FormError({ children }: { children: ReactNode }) {
  return (
    <p
      role="alert"
      className="flex items-start gap-2.5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
    >
      <CircleAlert
        size={18}
        strokeWidth={2.25}
        className="mt-px flex-none"
        aria-hidden
      />
      {children}
    </p>
  );
}

export function SubmitButton({
  loading,
  label,
  loadingLabel,
}: {
  loading: boolean;
  label: string;
  loadingLabel: string;
}) {
  return (
    <button
      type="submit"
      disabled={loading}
      className={buttonClass(
        "orange",
        "w-full disabled:cursor-not-allowed disabled:opacity-60",
      )}
    >
      {loading ? loadingLabel : label}
      {!loading && <ArrowRight {...ICON} />}
    </button>
  );
}

/** "Non hai un account? Registrati" row under the form. */
export function SwitchLink({
  question,
  href,
  label,
  className,
}: {
  question: string;
  href: string;
  label: string;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-v27-line pt-6 text-sm text-v27-muted",
        className,
      )}
    >
      {question}
      <Link
        href={href}
        className="inline-flex items-center gap-1.5 font-semibold text-v27-orange-ink"
      >
        {label} <ArrowRight size={16} strokeWidth={2.25} aria-hidden />
      </Link>
    </p>
  );
}
