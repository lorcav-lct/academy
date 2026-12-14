"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Lock,
  Pencil,
  UserRound,
} from "lucide-react";
import {
  getPackBySlug,
  isDepositEligible,
} from "@/lib/constants/packs";
import { getWorkshopBySlug, type Workshop } from "@/lib/constants/workshops";
import {
  editionOf,
  getEditionSettings,
  isPast,
  loadCatalog,
  packMasterclasses,
  productForEdition,
  resolveSaleEdition,
  type Catalog,
} from "@/lib/catalog/catalog";
import { createClient } from "@/lib/supabase/client";
import { TIER_LABEL } from "@/lib/checkout/theme";
import { cn } from "@/lib/utils";
import {
  buttonClass,
  CONTAINER,
  display,
  ICON,
  Tag,
} from "@/components/v27/ui";
import { getProductIcon } from "@/components/v27/checkout/brand";
import {
  mapCheckoutError,
  type AppliedPromo,
  type CheckoutError,
  type PaymentPlan,
} from "@/components/v27/checkout/logic";
import { OrderSummary } from "@/components/v27/checkout/summary";
import {
  ErrorAlert,
  MobileStickyBar,
  PackSwitcher,
} from "@/components/v27/checkout/parts";
import { MasterclassEditor } from "@/components/v27/checkout/masterclass-editor";
import { CheckoutSteps } from "@/components/v27/checkout/steps";

export function CheckoutContent() {
  const searchParams = useSearchParams();
  const packSlug = searchParams.get("pack") || "function";
  const mc1 = searchParams.get("mc1") ?? "";
  const mc2 = searchParams.get("mc2") ?? "";
  const requestedEdition = searchParams.get("edizione") ?? undefined;
  const basePack = getPackBySlug(packSlug);

  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<CheckoutError | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userLoading, setUserLoading] = useState(true);
  const [editorOpen, setEditorOpen] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [paymentPlan, setPaymentPlan] = useState<PaymentPlan>("full");
  // True when the logged-in user has an open caparra (deposit paid, balance
  // unpaid): the server auto-applies the -500€ credit, so reflect it here.
  const [depositCredit, setDepositCredit] = useState(false);
  // Edition of that open caparra: settling it always happens on its edition.
  const [depositEdition, setDepositEdition] = useState<string | null>(null);
  // Per-edition sale state, prices, deadlines and pack masterclasses.
  const [catalog, setCatalog] = useState<Catalog | null>(null);

  const sentinelRef = useRef<HTMLDivElement>(null);
  const [stickyVisible, setStickyVisible] = useState(false);

  // Promo code state
  const [promo, setPromo] = useState<AppliedPromo | null>(null);
  const [promoInput, setPromoInput] = useState("");
  const [promoError, setPromoError] = useState("");
  const [promoLoading, setPromoLoading] = useState(false);

  async function handleApplyPromo() {
    const code = promoInput.trim();
    if (!code) return;
    setPromoLoading(true);
    setPromoError("");
    try {
      const res = await fetch("/api/checkout/validate-promo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = await res.json();
      if (data.valid) {
        setPromo({
          id: data.id,
          code: data.code,
          label: data.label,
          percentOff: data.percentOff,
          amountOffCents: data.amountOffCents,
        });
        setPromoInput("");
        setPromoError("");
      } else {
        setPromoError(data.error || "Codice non valido.");
      }
    } catch {
      setPromoError("Errore di connessione, riprova.");
    } finally {
      setPromoLoading(false);
    }
  }

  function handleRemovePromo() {
    setPromo(null);
    setPromoInput("");
    setPromoError("");
  }

  // Fetch user info on mount
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!cancelled) {
          setUserEmail(user?.email ?? null);
          setUserLoading(false);
        }
        // Detect an open caparra to surface the -500€ credit on a bundle checkout.
        if (user) {
          const { data: openDeposit } = await supabase
            .from("orders")
            // "*": `edition` only exists once migration 034 is applied.
            .select("*")
            .eq("user_id", user.id)
            .eq("payment_plan", "deposit")
            .eq("status", "paid")
            .is("balance_order_id", null)
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle();
          if (!cancelled) {
            setDepositCredit(Boolean(openDeposit));
            setDepositEdition(
              openDeposit ? editionOf(openDeposit.edition) : null,
            );
          }
        }
        const c = await loadCatalog(supabase);
        if (!cancelled) setCatalog(c);
      } catch {
        if (!cancelled) setUserLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Show mobile sticky bar after scroll past sentinel
  useEffect(() => {
    if (!sentinelRef.current) return;
    const obs = new IntersectionObserver(
      ([entry]) => setStickyVisible(!entry.isIntersecting),
      { threshold: 0 },
    );
    obs.observe(sentinelRef.current);
    return () => obs.disconnect();
  }, []);
  // ── Pack not found ────────────────────────────────────────────
  if (!basePack) {
    return (
      <div data-design="v27" className="text-v27-ink">
        <div className={`${CONTAINER} pb-24 pt-12`}>
          <div className="mx-auto max-w-[640px] rounded-v27-panel bg-v27-surface p-8 shadow-v27-ring sm:p-12">
            <Tag>Errore</Tag>
            <h1 className={display("mt-4 text-[clamp(32px,4vw,48px)]")}>
              Prodotto non trovato.
            </h1>
            <p className="mt-4 text-[15px] text-v27-muted">
              Il link sembra rotto o il prodotto non è più disponibile.
            </p>
            <Link href="/pack" className={buttonClass("ink", "mt-7")}>
              Vedi i pack <ArrowRight {...ICON} aria-hidden />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ── Edition of this purchase (catalog) ────────────────────────
  const isBundle = basePack.type === "bundle";
  const settlesDeposit = isBundle && depositCredit && depositEdition !== null;
  const edition = settlesDeposit
    ? depositEdition
    : catalog
      ? resolveSaleEdition(catalog, basePack, requestedEdition)
      : (requestedEdition ?? null);
  // Not on sale in any (or the requested) edition. Unknown until loaded.
  const notOnSale = catalog !== null && edition === null;
  const pack =
    catalog && edition
      ? productForEdition(catalog, basePack, edition)
      : basePack;
  const settings =
    catalog && edition ? getEditionSettings(catalog, edition) : null;
  const availableWorkshops: Workshop[] =
    catalog && edition ? packMasterclasses(catalog, edition) : [];
  // Bundle prices of this edition for the tier switcher.
  const switcherPrices =
    catalog && edition
      ? Object.fromEntries(
          ["start", "pro", "elite"].flatMap((slug) => {
            const b = getPackBySlug(slug);
            return b
              ? [[slug, productForEdition(catalog, b, edition).priceCents]]
              : [];
          }),
        )
      : undefined;

  // ── Resolve masterclass selections (PRO/ELITE only) ───────────
  const masterclassIds = [mc1, mc2].filter(Boolean);
  const requiresMc =
    pack.type === "bundle" && (pack.masterclassSelectionCount ?? 0) > 0;
  const selectedMc =
    requiresMc && masterclassIds.length > 0
      ? masterclassIds
          .map((slug) => getWorkshopBySlug(slug))
          .filter((w): w is Workshop => Boolean(w))
      : [];

  const tierLabel = TIER_LABEL[pack.slug] ?? pack.name;
  // priceCents 0 (bundle TBD lato Stripe) oppure nessun Price ID configurato
  // (es. Masterclass International prima del setup Stripe) → non acquistabile.
  // Not on sale in the catalog → same treatment.
  const unavailable =
    notOnSale ||
    pack.priceCents === 0 ||
    (!pack.stripePriceId.test && !pack.stripePriceId.live);

  // ── Deadline-driven availability (bundles only; masterclasses unrestricted) ─
  const depositOpen =
    !!settings && settings.depositEnabled && !isPast(settings.depositPurchase);
  // A fresh pack purchase is closed past the pack deadline; settling an open
  // caparra (depositCredit) is allowed within its own balance window.
  const packClosed =
    isBundle && !depositCredit && !!settings && isPast(settings.packPurchase);

  // ── Build URL for post-auth return ────────────────────────────
  function baseParams(slug: string) {
    const params = new URLSearchParams({ pack: slug });
    if (requestedEdition) params.set("edizione", requestedEdition);
    return params;
  }

  function buildCheckoutUrl() {
    const params = baseParams(packSlug);
    if (mc1) params.set("mc1", mc1);
    if (mc2) params.set("mc2", mc2);
    return `/checkout?${params.toString()}`;
  }

  async function handleCheckout() {
    if (!catalog || !edition || unavailable || packClosed) return;
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      const next = buildCheckoutUrl();
      localStorage.setItem("pending_checkout", next);
      window.location.href = `/auth/register?next=${encodeURIComponent(next)}`;
      return;
    }

    try {
      const response = await fetch("/api/checkout/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packId: pack.slug,
          edition,
          workshopIds: [],
          masterclassIds,
          promotionCodeId: promo?.id ?? null,
          paymentPlan:
            isDepositEligible(pack) && depositOpen ? paymentPlan : "full",
        }),
      });
      const data = await response.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        if (data.detail) {
          // staging/dev: expose Stripe/DB error in console for diagnosis
          console.error("[checkout] server detail:", data.detail);
        }
        setError(mapCheckoutError(data.error, response.status, data.detail));
        setLoading(false);
      }
    } catch {
      setError(mapCheckoutError(null, 0));
      setLoading(false);
    }
  }

  function handleSelectorConfirm(slugs: string[]) {
    setEditorOpen(false);
    const params = baseParams(packSlug);
    if (slugs[0]) params.set("mc1", slugs[0]);
    if (slugs[1]) params.set("mc2", slugs[1]);
    router.replace(`/checkout?${params.toString()}`, { scroll: false });
  }

  function handleSwitchPack(newSlug: string) {
    if (newSlug === packSlug) return;
    const newPack = getPackBySlug(newSlug);
    const params = baseParams(newSlug);
    // Preserve masterclass selections only if the new pack still requires them
    const newRequiresMc =
      newPack?.type === "bundle" &&
      (newPack?.masterclassSelectionCount ?? 0) > 0;
    if (newRequiresMc) {
      if (mc1) params.set("mc1", mc1);
      if (mc2) params.set("mc2", mc2);
    }
    router.replace(`/checkout?${params.toString()}`, { scroll: false });
    setSwitcherOpen(false);
  }
  const backHref = isBundle
    ? "/pack"
    : pack.type === "certification"
      ? "/percorso/fipe-personal-trainer"
      : `/masterclass/${pack.workshopSlug ?? pack.slug}`;
  const kindLabel = isBundle
    ? "Pack"
    : pack.type === "course"
      ? "Blocco"
      : pack.type === "certification"
        ? "Certificazione"
        : "Masterclass";

  return (
    <div data-design="v27" className="text-v27-ink">
      <div className={`${CONTAINER} pb-32 pt-6 md:pb-24 lg:pt-10`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-v27-muted hover:text-v27-ink"
          >
            <ArrowLeft size={15} strokeWidth={2.25} aria-hidden /> Torna
            indietro
          </Link>
          <CheckoutSteps active={1} />
          <span className="hidden items-center gap-1.5 text-xs font-medium text-v27-muted sm:inline-flex">
            <Lock size={14} strokeWidth={2.25} aria-hidden /> Sicuro
          </span>
        </div>

        <header className="mt-8 max-w-[720px]">
          {/* TODO(copy) — legacy eyebrow said "Edizione 2026/27" (stale). */}
          <Tag>Checkout</Tag>
          <h1 className={display("mt-4 text-[clamp(34px,4.6vw,60px)]")}>
            Conferma il tuo ordine.
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-v27-muted">
            Verifica i dettagli qui sotto. Procedendo verrai reindirizzato al
            pagamento sicuro Stripe — torni in Academy a transazione completata.
          </p>
        </header>

        <div ref={sentinelRef} />

        <div className="mt-8 grid grid-cols-1 items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-8">
          <div className="grid min-w-0 grid-cols-1 gap-4">
            <AnimatePresence>
              {error && (
                <ErrorAlert
                  key={error.kind + error.title}
                  error={error}
                  onDismiss={() => setError(null)}
                />
              )}
            </AnimatePresence>

            {/* Product */}
            <section className="rounded-v27-card bg-v27-surface p-5 shadow-v27-ring sm:p-6">
              <div className="flex items-start gap-4">
                <span className="relative hidden size-24 flex-none overflow-hidden rounded-2xl bg-v27-peach sm:block">
                  <Image
                    src={getProductIcon(pack.slug)}
                    alt={pack.name}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-v27-orange-ink">
                    {kindLabel} · {tierLabel}
                  </p>
                  <h2 className="mt-1 font-grotesk text-2xl font-semibold leading-tight tracking-[-0.02em]">
                    {pack.name}
                  </h2>
                  <p className="mt-1 text-sm text-v27-muted">{pack.subtitle}</p>
                </div>
                {isBundle ? (
                  <button
                    type="button"
                    onClick={() => setSwitcherOpen((v) => !v)}
                    aria-expanded={switcherOpen}
                    aria-controls="pack-switcher"
                    className="inline-flex h-9 flex-none items-center gap-1 rounded-full bg-v27-canvas px-3.5 text-sm font-medium hover:bg-v27-peach"
                  >
                    Cambia
                    <ChevronDown
                      size={15}
                      strokeWidth={2.25}
                      aria-hidden
                      className={cn(
                        "transition-transform",
                        switcherOpen && "rotate-180",
                      )}
                    />
                  </button>
                ) : pack.type === "certification" ? null : (
                  <Link
                    href="/masterclass"
                    className="inline-flex h-9 flex-none items-center gap-1.5 rounded-full bg-v27-canvas px-3.5 text-sm font-medium hover:bg-v27-peach"
                  >
                    <Pencil size={13} strokeWidth={2.25} aria-hidden /> Modifica
                  </Link>
                )}
              </div>

              <AnimatePresence initial={false}>
                {isBundle && switcherOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{
                      duration: 0.28,
                      ease: [0.25, 0.46, 0.45, 0.94],
                    }}
                    className="overflow-hidden"
                  >
                    <div className="pt-5">
                      <PackSwitcher
                        currentSlug={packSlug}
                        prices={switcherPrices}
                        onSwitch={handleSwitchPack}
                        onClose={() => setSwitcherOpen(false)}
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="mt-5 border-t border-v27-line pt-5">
                <h3 className="text-[13px] font-medium text-v27-muted">
                  Cosa è incluso
                </h3>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {pack.includes.map((it) => (
                    <li key={it} className="flex gap-2.5 text-sm">
                      <Check
                        size={16}
                        strokeWidth={2.5}
                        className="mt-0.5 flex-none text-v27-orange-ink"
                        aria-hidden
                      />
                      <span>{it}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Selected masterclasses (PRO/ELITE) — edited inline, no modal */}
            {requiresMc && (
              <section className="rounded-v27-card bg-v27-surface p-5 shadow-v27-ring sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-grotesk text-lg font-semibold">
                    Le tue Masterclass · {selectedMc.length} di{" "}
                    {pack.masterclassSelectionCount}
                  </h2>
                  {!editorOpen && (
                    <button
                      type="button"
                      onClick={() => setEditorOpen(true)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-v27-orange-ink"
                    >
                      <Pencil size={14} strokeWidth={2.25} aria-hidden />{" "}
                      Modifica
                    </button>
                  )}
                </div>
                <div className="mt-4">
                  {editorOpen ? (
                    <MasterclassEditor
                      count={pack.masterclassSelectionCount ?? 2}
                      initialSelected={selectedMc.map((w) => w.slug)}
                      onConfirm={handleSelectorConfirm}
                      onClose={() => setEditorOpen(false)}
                      availableWorkshops={availableWorkshops}
                    />
                  ) : selectedMc.length > 0 ? (
                    <ul className="grid gap-2">
                      {selectedMc.map((w) => (
                        <li
                          key={w.slug}
                          className="flex items-start gap-3 rounded-xl bg-v27-canvas px-4 py-3"
                        >
                          <Check
                            size={16}
                            strokeWidth={2.5}
                            className="mt-0.5 flex-none text-v27-orange-ink"
                            aria-hidden
                          />
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold">
                              {w.title}
                            </span>
                            <span className="block text-xs text-v27-muted">
                              {w.trainerLabel} · {w.duration}
                            </span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-v27-peach px-4 py-3">
                      <p className="text-sm">
                        Non hai ancora selezionato le tue Masterclass.
                      </p>
                      <button
                        type="button"
                        onClick={() => setEditorOpen(true)}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-v27-orange-ink"
                      >
                        Selezionale ora
                        <ArrowRight size={15} strokeWidth={2.25} aria-hidden />
                      </button>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* Account */}
            <section className="flex items-center justify-between gap-3 rounded-v27-card bg-v27-surface p-5 shadow-v27-ring">
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid size-10 flex-none place-items-center rounded-full bg-v27-canvas">
                  <UserRound size={18} strokeWidth={2.25} aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs text-v27-muted">Account</span>
                  <span className="block truncate text-sm font-semibold">
                    {userLoading ? "..." : (userEmail ?? "Non autenticato")}
                  </span>
                </span>
              </div>
              <Link
                href="/account"
                className="text-sm font-semibold text-v27-orange-ink"
              >
                Account
              </Link>
            </section>

            {/* Trust */}
            <section className="rounded-v27-card bg-v27-peach p-5 sm:p-6">
              <h2 className="text-sm font-semibold">
                Pagamento e iscrizione, in sintesi.
              </h2>
              <ul className="mt-3 grid gap-1.5 text-sm leading-relaxed text-v27-ink/80">
                <li>
                  · Procedendo vieni reindirizzato al pagamento sicuro Stripe
                  (carta, Apple Pay, Google Pay).
                </li>
                <li>
                  · A transazione conclusa ricevi conferma via email e accesso
                  immediato all&rsquo;area account.
                </li>
                <li>
                  · Hai 14 giorni di recesso (Codice del Consumo) prima
                  dell&rsquo;inizio del percorso.
                </li>
                <li>
                  · Per assistenza:{" "}
                  <a
                    href="mailto:academy@lacertosus.com"
                    className="font-semibold text-v27-orange-ink underline underline-offset-2"
                  >
                    academy@lacertosus.com
                  </a>
                </li>
              </ul>
            </section>
          </div>

          <aside className="min-w-0 md:sticky md:top-28">
            <OrderSummary
              pack={pack}
              selectedMc={selectedMc}
              loading={loading}
              unavailable={unavailable}
              onCheckout={handleCheckout}
              promo={promo}
              promoInput={promoInput}
              promoError={promoError}
              promoLoading={promoLoading}
              onPromoInputChange={setPromoInput}
              onApplyPromo={handleApplyPromo}
              onRemovePromo={handleRemovePromo}
              paymentPlan={paymentPlan}
              onPaymentPlanChange={setPaymentPlan}
              depositCredit={depositCredit}
              depositOpen={depositOpen}
              packClosed={packClosed}
              balanceDeadline={settings?.depositBalance ?? ""}
            />
          </aside>
        </div>
      </div>

      <MobileStickyBar
        pack={pack}
        loading={loading}
        unavailable={unavailable || packClosed}
        visible={stickyVisible}
        onCheckout={handleCheckout}
        isDeposit={
          isDepositEligible(pack) &&
          !depositCredit &&
          depositOpen &&
          paymentPlan === "deposit"
        }
        depositCredit={depositCredit && isDepositEligible(pack)}
      />
    </div>
  );
}
