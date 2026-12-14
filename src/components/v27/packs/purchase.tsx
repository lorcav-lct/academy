"use client";

import { useState } from "react";
import { ArrowRight, Check, Lock } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { buttonClass, ICON } from "../ui";

/** Serializable masterclass option prepared on the server. */
export interface MasterclassOption {
  slug: string;
  title: string;
  trainer: string;
  domain?: string;
  pitch?: string;
}

/**
 * Same rule as the legacy pack flow: logged-out visitors go through
 * registration with the full checkout URL (selection included) stored as
 * `pending_checkout`, so nothing is lost on the way.
 */
async function goToCheckout(dest: string) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    localStorage.setItem("pending_checkout", dest);
    window.location.href = `/auth/register?next=${encodeURIComponent(dest)}`;
    return;
  }
  window.location.href = dest;
}

function checkoutUrl(packSlug: string, selected: string[], edition?: string) {
  const params = new URLSearchParams({ pack: packSlug });
  if (edition) params.set("edizione", edition);
  if (selected[0]) params.set("mc1", selected[0]);
  if (selected[1]) params.set("mc2", selected[1]);
  return `/checkout?${params.toString()}`;
}

function BuyButton({
  label,
  disabled,
  onClick,
  className,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  className?: string;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={disabled || busy}
      onClick={() => {
        setBusy(true);
        onClick();
      }}
      className={buttonClass(
        "orange",
        cn("disabled:cursor-not-allowed disabled:opacity-50", className),
      )}
    >
      {busy ? "Un attimo…" : label}
      {!busy && <ArrowRight {...ICON} />}
    </button>
  );
}

/** Pack without a masterclass choice (START): one button to checkout. */
export function PackBuyButton({
  packSlug,
  edition,
  label,
  closed,
  className,
}: {
  packSlug: string;
  /** Edition the purchase belongs to (catalog); omitted = server default. */
  edition?: string;
  label: string;
  closed: boolean;
  className?: string;
}) {
  if (closed) {
    return (
      <span
        className={buttonClass(
          "white",
          cn("cursor-not-allowed opacity-60", className),
        )}
      >
        <Lock {...ICON} /> Iscrizioni chiuse
      </span>
    );
  }
  return (
    <BuyButton
      label={label}
      className={className}
      onClick={() => goToCheckout(checkoutUrl(packSlug, [], edition))}
    />
  );
}

/** Inline masterclass choice for PRO/ELITE, then straight to checkout. */
export function MasterclassPicker({
  packSlug,
  edition,
  packName,
  count,
  options,
  closed,
}: {
  packSlug: string;
  edition?: string;
  packName: string;
  count: number;
  options: MasterclassOption[];
  closed: boolean;
}) {
  const [selected, setSelected] = useState<string[]>([]);
  const complete = selected.length === count;

  function toggle(slug: string) {
    setSelected((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug);
      if (prev.length >= count) return prev;
      return [...prev, slug];
    });
  }

  return (
    <div>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {options.map((o) => {
          const on = selected.includes(o.slug);
          const full = !on && selected.length >= count;
          return (
            <li key={o.slug}>
              <button
                type="button"
                aria-pressed={on}
                disabled={full || closed}
                onClick={() => toggle(o.slug)}
                className={cn(
                  "flex h-full w-full flex-col rounded-v27-card p-5 text-left transition duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-v27-orange",
                  on
                    ? "bg-v27-ink text-white"
                    : "bg-v27-surface shadow-v27-ring hover:shadow-v27-lift",
                  (full || closed) && "cursor-not-allowed opacity-45",
                )}
              >
                <span className="flex items-start justify-between gap-3">
                  <span
                    className={cn(
                      "text-xs font-medium",
                      on ? "text-v27-orange" : "text-v27-orange-ink",
                    )}
                  >
                    {o.domain ?? "Masterclass"}
                  </span>
                  <span
                    aria-hidden
                    className={cn(
                      "grid size-6 flex-none place-items-center rounded-full",
                      on
                        ? "bg-v27-orange text-v27-ink"
                        : "shadow-[inset_0_0_0_1.5px_#c7c7cc]",
                    )}
                  >
                    {on && <Check size={14} strokeWidth={3} />}
                  </span>
                </span>
                <span className="mt-2 font-grotesk text-xl font-semibold leading-tight tracking-[-0.01em]">
                  {o.title}
                </span>
                <span
                  className={cn(
                    "mt-2 text-sm leading-snug",
                    on ? "text-white/75" : "text-v27-muted",
                  )}
                >
                  {/* The pitch already names the trainer when present. */}
                  {o.pitch ?? o.trainer}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="sticky bottom-4 z-20 mt-5">
        <div className="flex flex-col gap-4 rounded-v27-card bg-v27-surface p-4 shadow-v27-float ring-1 ring-v27-line sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div aria-live="polite">
            <p className="text-[13px] text-v27-muted">
              Pack {packName} · {selected.length} di {count} masterclass
            </p>
            <p className="mt-0.5 text-[15px] font-semibold">
              {selected.length === 0
                ? `Scegli ${count} masterclass per continuare`
                : options
                    .filter((o) => selected.includes(o.slug))
                    .map((o) => o.title)
                    .join(" + ")}
            </p>
          </div>
          {closed ? (
            <span
              className={buttonClass("white", "cursor-not-allowed opacity-60")}
            >
              <Lock {...ICON} /> Iscrizioni chiuse
            </span>
          ) : (
            <BuyButton
              label="Continua al checkout"
              disabled={!complete}
              onClick={() => goToCheckout(checkoutUrl(packSlug, selected, edition))}
            />
          )}
        </div>
      </div>
    </div>
  );
}
