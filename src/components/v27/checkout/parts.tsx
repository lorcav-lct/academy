"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Check, CircleAlert, X } from "lucide-react";
import {
  DEPOSIT_PRICE_CENTS,
  type AcademyProduct,
} from "@/lib/constants/packs";
import {
  BUNDLE_PRICE_DISPLAY,
  BUNDLE_SLUGS,
  TIER_LABEL,
  TIER_TAGLINE,
  formatEur,
  formatPriceClean,
  getDisplayCents,
} from "@/lib/checkout/theme";
import { usePromoPricing } from "@/lib/promos/client";
import { cn } from "@/lib/utils";
import type { CheckoutError } from "./logic";

const ERROR_RELOAD_SECONDS = 5;

/** Checkout error banner with optional auto-reload countdown (logic verbatim). */
export function ErrorAlert({
  error,
  onDismiss,
}: {
  error: CheckoutError;
  onDismiss: () => void;
}) {
  const [secondsLeft, setSecondsLeft] = useState(ERROR_RELOAD_SECONDS);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!error.autoReload || paused) return;
    if (secondsLeft <= 0) {
      if (error.kind === "auth") {
        window.location.href = "/auth/login";
      } else {
        window.location.reload();
      }
      return;
    }
    const id = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [secondsLeft, paused, error.autoReload, error.kind]);

  // Reset countdown when a new error replaces this one
  useEffect(() => {
    setSecondsLeft(ERROR_RELOAD_SECONDS);
    setPaused(false);
  }, [error]);

  const reloadLabel =
    error.kind === "auth" ? "Vai al login ora" : "Riprova subito";

  function handleReloadNow() {
    if (error.kind === "auth") {
      window.location.href = "/auth/login";
    } else {
      window.location.reload();
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25 }}
      role="alert"
      aria-live="assertive"
      className="flex items-start gap-3 rounded-v27-card bg-red-50 p-5 text-red-900"
    >
      <CircleAlert
        size={20}
        strokeWidth={2.25}
        className="mt-0.5 flex-none text-red-600"
        aria-hidden
      />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{error.title}</p>
        <p className="mt-1 text-sm leading-relaxed">{error.message}</p>
        <p className="mt-1 text-xs text-red-800/80">{error.hint}</p>
        {error.autoReload && (
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <p className="text-xs">
              {paused
                ? "Aggiornamento automatico in pausa."
                : secondsLeft > 0
                  ? `Aggiornamento automatico in ${secondsLeft}s…`
                  : "Aggiornamento in corso…"}
            </p>
            <button
              type="button"
              onClick={handleReloadNow}
              className="h-8 rounded-full bg-red-600 px-3 text-xs font-medium text-white"
            >
              {reloadLabel}
            </button>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="text-xs font-medium underline"
            >
              {paused ? "Riprendi" : "Annulla"}
            </button>
          </div>
        )}
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Chiudi avviso"
        className="grid size-8 flex-none place-items-center rounded-full hover:bg-red-100"
      >
        <X size={16} strokeWidth={2.25} aria-hidden />
      </button>
    </motion.div>
  );
}

/** Mobile bottom bar shown once the summary scrolls away (logic verbatim). */
export function MobileStickyBar({
  pack,
  loading,
  unavailable,
  visible,
  onCheckout,
  isDeposit,
  depositCredit,
}: {
  pack: AcademyProduct;
  loading: boolean;
  unavailable: boolean;
  visible: boolean;
  onCheckout: () => void;
  isDeposit: boolean;
  depositCredit: boolean;
}) {
  const grossCents = getDisplayCents(pack);
  const launchRaw = usePromoPricing(pack.slug, grossCents);
  // No launch promo on the caparra or while settling it.
  const launch = isDeposit || depositCredit ? null : launchRaw;
  const finalCents = isDeposit
    ? DEPOSIT_PRICE_CENTS
    : depositCredit
      ? Math.max(0, grossCents - DEPOSIT_PRICE_CENTS)
      : launch
        ? launch.final
        : grossCents;

  return (
    <motion.div
      initial={{ y: 100 }}
      animate={{ y: visible ? 0 : 100 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      aria-hidden={!visible}
      style={{ pointerEvents: visible ? "auto" : "none" }}
      className="fixed inset-x-0 bottom-0 z-40 md:hidden"
    >
      <div className="flex items-center justify-between gap-4 border-t border-white/10 bg-v27-ink py-3 pl-4 pr-[92px] sm:pr-[270px] pb-[max(12px,env(safe-area-inset-bottom))] text-white">
        <div className="min-w-0">
          <span
            className={cn(
              "block truncate text-xs",
              launch || isDeposit || depositCredit
                ? "text-v27-orange"
                : "text-white/60",
            )}
          >
            {isDeposit
              ? "Caparra · Oggi"
              : depositCredit
                ? "Saldo · Caparra −500€"
                : launch
                  ? `${launch.promo.name} · Totale`
                  : "Totale"}
          </span>
          <span className="flex items-baseline gap-2">
            {(launch || depositCredit) && (
              <s className="text-xs text-white/50">{formatEur(grossCents)}</s>
            )}
            <span className="font-grotesk text-xl font-semibold tabular-nums">
              {finalCents > 0 ? formatEur(finalCents) : "TBD"}
            </span>
          </span>
        </div>
        <button
          onClick={onCheckout}
          disabled={loading || unavailable}
          tabIndex={visible ? 0 : -1}
          className="inline-flex h-11 flex-none items-center gap-2 rounded-full bg-v27-orange px-5 text-sm font-medium text-v27-ink disabled:opacity-50"
        >
          <span>
            {loading
              ? "..."
              : unavailable
                ? "Soon"
                : isDeposit
                  ? "Caparra"
                  : "Paga"}
          </span>
          {!loading && !unavailable && (
            <ArrowRight size={16} strokeWidth={2.25} aria-hidden />
          )}
        </button>
      </div>
    </motion.div>
  );
}

/** Inline tier chooser toggled by "Cambia". */
export function PackSwitcher({
  currentSlug,
  prices,
  onSwitch,
  onClose,
}: {
  currentSlug: string;
  /** Edition prices by slug; falls back to the display list prices. */
  prices?: Record<string, number>;
  onSwitch: (slug: string) => void;
  onClose: () => void;
}) {
  return (
    <div id="pack-switcher" className="rounded-2xl bg-v27-canvas p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium">Scegli un altro pack</p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Chiudi selettore pack"
          className="inline-flex items-center gap-1 text-xs font-medium text-v27-muted hover:text-v27-ink"
        >
          <X size={14} strokeWidth={2.25} aria-hidden /> Chiudi
        </button>
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {BUNDLE_SLUGS.map((slug) => {
          const active = slug === currentSlug;
          const priceCents = prices?.[slug] ?? BUNDLE_PRICE_DISPLAY[slug] ?? 0;
          return (
            <button
              key={slug}
              type="button"
              onClick={() => !active && onSwitch(slug)}
              aria-pressed={active}
              className={cn(
                "relative flex flex-col items-start rounded-xl p-3 text-left transition",
                active
                  ? "cursor-default bg-v27-ink text-white"
                  : "bg-v27-surface shadow-v27-ring hover:bg-v27-peach",
              )}
            >
              <span
                className={cn(
                  "text-xs",
                  active ? "text-white/60" : "text-v27-muted",
                )}
              >
                Pack
              </span>
              <span className="font-grotesk text-lg font-semibold">
                {TIER_LABEL[slug]}
              </span>
              <span className="mt-1 text-sm font-semibold tabular-nums">
                {formatPriceClean(priceCents)}
              </span>
              <span
                className={cn(
                  "text-xs",
                  active ? "text-white/60" : "text-v27-muted",
                )}
              >
                {TIER_TAGLINE[slug]}
              </span>
              {active && (
                <Check
                  size={16}
                  strokeWidth={2.75}
                  className="absolute right-3 top-3 text-v27-orange"
                  aria-hidden
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
