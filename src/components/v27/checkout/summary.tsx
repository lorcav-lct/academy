"use client";

import { useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  Lock,
  LoaderCircle,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
import {
  isDepositEligible,
  DEPOSIT_PRICE_CENTS,
  type AcademyProduct,
} from "@/lib/constants/packs";
import type { Workshop } from "@/lib/constants/workshops";
import { formatDeadline } from "@/lib/settings/deadlines";
import {
  TIER_LABEL,
  formatEur,
  getDisplayCents,
  splitVat,
} from "@/lib/checkout/theme";
import { usePromoPricing } from "@/lib/promos/client";
import { cn } from "@/lib/utils";
import { buttonClass, ICON, Tag } from "../ui";
import { getProductIcon, PaymentLogo } from "./brand";
import {
  computeDiscountCents,
  type AppliedPromo,
  type PaymentPlan,
} from "./logic";

/** Full upfront vs 500€ deposit (bundles only, while the window is open). */
function PaymentPlanToggle({
  value,
  onChange,
  balanceCents,
  balanceDeadline,
}: {
  value: PaymentPlan;
  onChange: (p: PaymentPlan) => void;
  balanceCents: number;
  balanceDeadline: string;
}) {
  const options: { id: PaymentPlan; title: string; sub: string }[] = [
    { id: "full", title: "Tutto subito", sub: "Paghi l'intero importo ora" },
    {
      id: "deposit",
      title: "Solo caparra · 500€",
      sub: `Saldo ${formatEur(balanceCents)}${until(balanceDeadline)}`,
    },
  ];
  return (
    <fieldset className="mt-5">
      <legend className="text-[13px] font-medium text-v27-muted">
        Modalità di pagamento
      </legend>
      <div className="mt-2 grid gap-2">
        {options.map((o) => {
          const active = value === o.id;
          return (
            <button
              key={o.id}
              type="button"
              onClick={() => onChange(o.id)}
              aria-pressed={active}
              className={cn(
                "flex items-start gap-3 rounded-xl p-3.5 text-left transition",
                active
                  ? "bg-v27-peach ring-2 ring-v27-orange"
                  : "bg-v27-canvas hover:bg-v27-peach",
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "mt-0.5 grid size-4 flex-none place-items-center rounded-full ring-2",
                  active ? "ring-v27-orange" : "ring-v27-line",
                )}
              >
                {active && (
                  <span className="size-2 rounded-full bg-v27-orange" />
                )}
              </span>
              <span>
                <span className="block text-sm font-semibold">{o.title}</span>
                <span className="block text-xs text-v27-muted">{o.sub}</span>
              </span>
            </button>
          );
        })}
      </div>
      {value === "deposit" && (
        <p className="mt-2 text-xs leading-relaxed text-v27-muted">
          La caparra di 500€ (IVA inclusa) blocca il posto ma{" "}
          <strong className="font-semibold text-v27-ink">
            non è rimborsabile
          </strong>
          . L&apos;iscrizione si attiva al saldo.
        </p>
      )}
    </fieldset>
  );
}

function PromoSection({
  promo,
  input,
  error,
  loading,
  onChange,
  onApply,
  onRemove,
}: {
  promo: AppliedPromo | null;
  input: string;
  error: string;
  loading: boolean;
  onChange: (v: string) => void;
  onApply: () => void;
  onRemove: () => void;
}) {
  const [open, setOpen] = useState(false);

  // If a promo is applied, show the applied state regardless of `open`
  if (promo) {
    return (
      <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-v27-peach px-4 py-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-v27-muted">Codice applicato</p>
          <p className="truncate text-sm font-semibold">
            <span className="font-mono">{promo.code}</span>{" "}
            <span className="text-v27-orange-ink">{promo.label}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={onRemove}
          aria-label="Rimuovi codice promo"
          className="text-xs font-medium text-v27-muted underline hover:text-v27-ink"
        >
          Rimuovi
        </button>
      </div>
    );
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-v27-orange-ink"
      >
        <Plus size={15} strokeWidth={2.25} aria-hidden />
        <span>Hai un codice promo?</span>
      </button>
    );
  }

  return (
    <div className="mt-4">
      <label
        htmlFor="promo-code"
        className="text-[13px] font-medium text-v27-muted"
      >
        Codice promo
      </label>
      <div className="mt-1.5 flex gap-2">
        <input
          id="promo-code"
          type="text"
          value={input}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              if (input.trim()) onApply();
            }
          }}
          placeholder="ES. EARLYBIRD"
          autoFocus
          className="h-11 min-w-0 flex-1 rounded-full bg-v27-canvas px-4 font-mono text-sm uppercase shadow-v27-ring outline-none focus:ring-2 focus:ring-v27-orange"
        />
        <button
          type="button"
          onClick={onApply}
          disabled={loading || !input.trim()}
          className="h-11 flex-none rounded-full bg-v27-ink px-5 text-sm font-medium text-white disabled:opacity-40"
        >
          {loading ? "…" : "Applica"}
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-1.5 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

function Line({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "orange" | "muted";
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 text-sm">
      <span
        className={cn(
          tone === "orange" && "font-medium text-v27-orange-ink",
          tone === "muted" && "text-v27-muted",
        )}
      >
        {label}
      </span>
      <span
        className={cn(
          "tabular-nums",
          tone === "orange"
            ? "font-semibold text-v27-orange-ink"
            : "font-medium",
        )}
      >
        {value}
      </span>
    </div>
  );
}

/** Right-column order card: lines, plan, discounts, total, CTA, trust. */
/** " entro il 7 agosto 2027", or "" when the edition has no balance deadline. */
const until = (deadline: string) =>
  deadline ? ` entro il ${formatDeadline(deadline)}` : "";

export function OrderSummary({
  pack,
  selectedMc,
  loading,
  unavailable,
  onCheckout,
  promo,
  promoInput,
  promoError,
  promoLoading,
  onPromoInputChange,
  onApplyPromo,
  onRemovePromo,
  paymentPlan,
  onPaymentPlanChange,
  depositCredit,
  depositOpen,
  packClosed,
  balanceDeadline,
}: {
  pack: AcademyProduct;
  selectedMc: Workshop[];
  loading: boolean;
  unavailable: boolean;
  onCheckout: () => void;
  promo: AppliedPromo | null;
  promoInput: string;
  promoError: string;
  promoLoading: boolean;
  onPromoInputChange: (v: string) => void;
  onApplyPromo: () => void;
  onRemovePromo: () => void;
  paymentPlan: PaymentPlan;
  onPaymentPlanChange: (p: PaymentPlan) => void;
  depositCredit: boolean;
  /** Caparra purchase still open (before its deadline). */
  depositOpen: boolean;
  /** Pack purchase window closed (after pack deadline, not settling). */
  packClosed: boolean;
  balanceDeadline: string;
}) {
  const grossCents = getDisplayCents(pack);
  const depositEligible = isDepositEligible(pack);
  // Settling an existing caparra: -500€ credit auto-applied by the server.
  const showCredit = depositCredit && depositEligible;
  // Offer the caparra only while its purchase window is open and no caparra is
  // already being settled.
  const canDeposit = depositEligible && !showCredit && depositOpen;
  // Don't offer a new caparra while one is open.
  const isDeposit = canDeposit && paymentPlan === "deposit";
  const depositBalanceCents = Math.max(0, grossCents - DEPOSIT_PRICE_CENTS);
  const creditedTotalCents = Math.max(0, grossCents - DEPOSIT_PRICE_CENTS);
  const launch = usePromoPricing(pack.slug, grossCents);
  // Auto-promo (server-side) overrides any manual user code (no stacking on Stripe).
  const launchDiscountCents = launch ? launch.discount : 0;
  const manualDiscountCents = launch
    ? 0
    : computeDiscountCents(grossCents, promo);
  const totalDiscountCents = launchDiscountCents + manualDiscountCents;
  const finalGrossCents = Math.max(0, grossCents - totalDiscountCents);
  const { net, vat } = splitVat(finalGrossCents);
  const tierLabel = TIER_LABEL[pack.slug] ?? pack.name;
  const isBundle = pack.type === "bundle";
  const itemLabel = isBundle ? `Pack ${tierLabel}` : pack.name;

  const trust = [
    {
      Icon: Lock,
      title: "Pagamento crittografato",
      desc: "Stripe · standard PCI-DSS Level 1",
    },
    isDeposit
      ? {
          Icon: RotateCcw,
          title: "Caparra non rimborsabile",
          desc: `Saldo${until(balanceDeadline)} per attivare l'iscrizione`,
        }
      : {
          Icon: RotateCcw,
          title: "14 giorni di recesso",
          desc: "Cancellazione gratuita prima dell'inizio",
        },
    {
      Icon: ShieldCheck,
      title: "Pagamento flessibile",
      desc: "Rateizzazione disponibile su richiesta",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-3">
      <div className="rounded-v27-card bg-v27-surface p-5 shadow-v27-ring sm:p-6">
        <h2 className="font-grotesk text-lg font-semibold">Riepilogo ordine</h2>

        <div className="mt-4 grid grid-cols-1 gap-3">
          <div className="flex items-center gap-3">
            <span className="relative size-11 flex-none overflow-hidden rounded-xl bg-v27-peach">
              <Image
                src={getProductIcon(pack.slug)}
                alt={pack.name}
                fill
                sizes="44px"
                className="object-cover"
              />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">
                {itemLabel}
              </span>
              <span className="block truncate text-xs text-v27-muted">
                {pack.subtitle}
              </span>
            </span>
            <span className="text-sm font-semibold tabular-nums">
              {grossCents > 0 ? formatEur(grossCents) : "TBD"}
            </span>
          </div>
          {selectedMc.map((w) => (
            <div
              key={w.slug}
              className="flex items-center justify-between gap-3 pl-14 text-sm"
            >
              <span className="min-w-0 truncate">+ {w.title}</span>
              <span className="flex-none text-xs font-medium text-v27-muted">
                Inclusa
              </span>
            </div>
          ))}
        </div>

        <div className="mt-5 border-t border-v27-line" />

        {canDeposit && (
          <PaymentPlanToggle
            value={paymentPlan}
            onChange={onPaymentPlanChange}
            balanceCents={depositBalanceCents}
            balanceDeadline={balanceDeadline}
          />
        )}

        {showCredit ? (
          <div className="mt-5 flex items-start gap-3 rounded-xl bg-v27-peach p-4">
            <Wallet
              size={18}
              strokeWidth={2.25}
              className="mt-0.5 flex-none text-v27-orange-ink"
              aria-hidden
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">Credito caparra applicato</p>
              <p className="mt-0.5 text-xs text-v27-muted">
                Hai già versato {formatEur(DEPOSIT_PRICE_CENTS)}: lo scaliamo
                dal saldo di questo pack.
              </p>
            </div>
            <span className="text-sm font-semibold tabular-nums text-v27-orange-ink">
              −{formatEur(DEPOSIT_PRICE_CENTS)}
            </span>
          </div>
        ) : isDeposit ? (
          <div className="mt-5 grid gap-2">
            <Line
              label="Caparra oggi"
              value={formatEur(DEPOSIT_PRICE_CENTS)}
              tone="orange"
            />
            <Line
              label={`Saldo${until(balanceDeadline) || " da versare"}`}
              value={formatEur(depositBalanceCents)}
              tone="muted"
            />
          </div>
        ) : (
          <>
            {launch && (
              <div className="mt-5 flex items-start gap-3 rounded-xl bg-v27-ink p-4 text-white">
                <Sparkles
                  size={18}
                  strokeWidth={2.25}
                  className="mt-0.5 flex-none text-v27-orange"
                  aria-hidden
                />
                <div>
                  <Tag variant="orange">{launch.promo.name}</Tag>
                  <p className="mt-2 text-sm font-semibold">
                    {launch.promo.headline ?? "Sconto applicato"}
                  </p>
                  <p className="mt-0.5 text-xs text-white/70">
                    Risparmi {formatEur(launch.discount)}
                    {launch.promo.subtitle ? ` · ${launch.promo.subtitle}` : ""}
                  </p>
                </div>
              </div>
            )}

            {grossCents > 0 && !launch && (
              <PromoSection
                promo={promo}
                input={promoInput}
                error={promoError}
                loading={promoLoading}
                onChange={onPromoInputChange}
                onApply={onApplyPromo}
                onRemove={onRemovePromo}
              />
            )}

            <div className="mt-5 grid gap-2">
              {launchDiscountCents > 0 && (
                <Line
                  label={`Sconto · ${launch?.promo.name}`}
                  value={`−${formatEur(launchDiscountCents, true)}`}
                  tone="orange"
                />
              )}
              {manualDiscountCents > 0 && (
                <Line
                  label={`Sconto · ${promo?.code ?? ""}`}
                  value={`−${formatEur(manualDiscountCents, true)}`}
                  tone="orange"
                />
              )}
              {finalGrossCents > 0 && (
                <>
                  <Line
                    label="Imponibile"
                    value={formatEur(net, true)}
                    tone="muted"
                  />
                  <Line
                    label="IVA 22%"
                    value={formatEur(vat, true)}
                    tone="muted"
                  />
                </>
              )}
            </div>
          </>
        )}

        <div className="mt-5 flex items-end justify-between gap-4 border-t border-v27-line pt-5">
          <span className="text-sm font-medium">
            {isDeposit ? "Da pagare oggi" : showCredit ? "Saldo" : "Totale"}
          </span>
          <span className="flex items-baseline gap-2">
            {((!isDeposit && totalDiscountCents > 0) || showCredit) && (
              <s className="text-sm text-v27-muted tabular-nums">
                {formatEur(grossCents)}
              </s>
            )}
            <span className="font-grotesk text-[34px] font-semibold leading-none tracking-[-0.02em] tabular-nums">
              {isDeposit
                ? formatEur(DEPOSIT_PRICE_CENTS)
                : showCredit
                  ? formatEur(creditedTotalCents)
                  : finalGrossCents > 0
                    ? formatEur(finalGrossCents)
                    : "TBD"}
            </span>
          </span>
        </div>
        {(isDeposit || showCredit || finalGrossCents > 0) && (
          <p className="mt-1 text-right text-xs text-v27-muted">IVA inclusa</p>
        )}

        <button
          onClick={onCheckout}
          disabled={loading || unavailable || packClosed}
          className={buttonClass(
            "orange",
            "mt-5 w-full disabled:cursor-not-allowed disabled:opacity-50",
          )}
        >
          {loading ? (
            <>
              Reindirizzamento…
              <LoaderCircle
                {...ICON}
                className="motion-safe:animate-spin"
                aria-hidden
              />
            </>
          ) : packClosed ? (
            <>
              <Lock {...ICON} aria-hidden /> Iscrizioni chiuse
            </>
          ) : unavailable ? (
            "Prossimamente"
          ) : (
            <>
              {isDeposit
                ? "Versa la caparra"
                : showCredit
                  ? "Salda il pack"
                  : "Paga con Stripe"}
              <ArrowRight {...ICON} aria-hidden />
            </>
          )}
        </button>
        {!unavailable && (
          <p className="mt-2 text-center text-xs text-v27-muted">
            Sarai reindirizzato al pagamento sicuro Stripe
          </p>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-center gap-1.5">
          <span className="mr-1 text-xs text-v27-muted">Accettiamo</span>
          <PaymentLogo brand="visa" />
          <PaymentLogo brand="mastercard" />
          <PaymentLogo brand="amex" />
          <PaymentLogo brand="applepay" />
          <PaymentLogo brand="googlepay" />
        </div>
      </div>

      <ul className="grid gap-2 rounded-v27-card bg-v27-surface p-5 shadow-v27-ring">
        {trust.map(({ Icon, title, desc }) => (
          <li key={title} className="flex items-start gap-3">
            <Icon
              size={18}
              strokeWidth={2.25}
              className="mt-0.5 flex-none text-v27-orange-ink"
              aria-hidden
            />
            <span>
              <span className="block text-sm font-semibold">{title}</span>
              <span className="block text-xs text-v27-muted">{desc}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
