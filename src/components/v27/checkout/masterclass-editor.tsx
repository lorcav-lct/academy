"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { WORKSHOPS, type Workshop } from "@/lib/constants/workshops";
import { CREDENTIALS } from "@/lib/constants/masterclass-credentials";
import { cn } from "@/lib/utils";
import { buttonClass } from "../ui";

/**
 * Inline replacement of the legacy MasterclassSelector modal: same props and
 * same rules (exactly `count` picks, featured first), rendered in the page.
 */
export function MasterclassEditor({
  count,
  initialSelected,
  onConfirm,
  onClose,
  availableWorkshops,
}: {
  count: number;
  initialSelected?: string[];
  onConfirm: (selected: string[]) => void;
  onClose: () => void;
  availableWorkshops?: Workshop[];
}) {
  const [selected, setSelected] = useState<string[]>(initialSelected ?? []);

  function toggle(slug: string) {
    setSelected((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug);
      if (prev.length >= count) return prev;
      return [...prev, slug];
    });
  }

  const sorted = [...(availableWorkshops ?? WORKSHOPS)].sort((a, b) => {
    const af = CREDENTIALS[a.slug]?.featured ? 0 : 1;
    const bf = CREDENTIALS[b.slug]?.featured ? 0 : 1;
    if (af !== bf) return af - bf;
    return a.sortOrder - b.sortOrder;
  });

  const complete = selected.length === count;
  const initial = initialSelected ?? [];
  const pristine =
    selected.length === initial.length &&
    selected.every((s) => initial.includes(s));

  return (
    <div className="rounded-2xl bg-v27-canvas p-4 sm:p-5">
      <p className="text-sm font-medium" aria-live="polite">
        Scegli {count} masterclass ·{" "}
        <span className="text-v27-orange-ink">
          {selected.length} di {count}
        </span>
      </p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {sorted.map((w) => {
          const on = selected.includes(w.slug);
          const full = !on && selected.length >= count;
          const cred = CREDENTIALS[w.slug];
          return (
            <li key={w.slug}>
              <button
                type="button"
                aria-pressed={on}
                disabled={full}
                onClick={() => toggle(w.slug)}
                className={cn(
                  "flex h-full w-full items-start gap-3 rounded-xl p-3 text-left transition",
                  on
                    ? "bg-v27-ink text-white"
                    : "bg-v27-surface shadow-v27-ring hover:bg-v27-peach",
                  full && "cursor-not-allowed opacity-45 hover:bg-v27-surface",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "mt-0.5 grid size-5 flex-none place-items-center rounded-md",
                    on ? "bg-v27-orange text-v27-ink" : "shadow-v27-ring",
                  )}
                >
                  {on && <Check size={14} strokeWidth={3} />}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold leading-tight">
                    {w.title}
                  </span>
                  <span
                    className={cn(
                      "mt-0.5 block text-xs",
                      on ? "text-white/70" : "text-v27-muted",
                    )}
                  >
                    {cred?.pitch ?? w.trainerLabel}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="mt-4 flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="h-11 rounded-full px-5 text-sm font-medium text-v27-muted hover:text-v27-ink"
        >
          Annulla
        </button>
        <button
          type="button"
          disabled={!complete || pristine}
          onClick={() => onConfirm(selected)}
          className={buttonClass(
            "ink",
            "h-11 disabled:cursor-not-allowed disabled:opacity-40",
          )}
        >
          {initialSelected
            ? pristine
              ? "Nessuna modifica"
              : "Salva modifiche"
            : "Conferma e procedi"}
        </button>
      </div>
    </div>
  );
}
