"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import QRCode from "qrcode";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CircleCheck,
  Copy,
  LoaderCircle,
  Lock,
  Mail,
  QrCode,
  RotateCcw,
  SearchX,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { getPackBySlug, type AcademyProduct } from "@/lib/constants/packs";
import { formatDeadline } from "@/lib/settings/deadlines";
import {
  editionOf,
  getEditionSettings,
  loadCatalog,
} from "@/lib/catalog/catalog";
import { getWorkshopBySlug } from "@/lib/constants/workshops";
import { getCourseBySlug } from "@/lib/constants/courses";
import {
  TIER_LABEL,
  formatEur,
  getDisplayCents,
  splitVat,
} from "@/lib/checkout/theme";
import {
  buttonClass,
  CONTAINER,
  display,
  ICON,
  Mark,
  Tag,
} from "@/components/v27/ui";
import { getProductIcon } from "@/components/v27/checkout/brand";
import { CheckoutSteps } from "@/components/v27/checkout/steps";

/* ──────────────────────────────────────────────────────────────
   Types
─────────────────────────────────────────────────────────────── */
interface OrderRow {
  id: string;
  status: "pending" | "paid" | "cancelled" | "refunded";
  amount_cents: number;
  tax_cents: number | null;
  pack_id: string | null;
  payment_plan: string | null;
  selected_workshop_ids: string[] | null;
  stripe_checkout_session_id: string | null;
  stripe_payment_intent_id: string | null;
  billing_name: string | null;
  billing_email: string | null;
  created_at: string;
  updated_at: string;
  /** Absent until migration 034 is applied. */
  edition?: string | null;
}

interface TicketRow {
  id: string;
  course_id: string | null;
  is_used: boolean;
  qr_image_url: string | null;
}

/* ──────────────────────────────────────────────────────────────
   Helpers
─────────────────────────────────────────────────────────────── */

function formatDateLong(iso: string): string {
  return new Date(iso).toLocaleDateString("it-IT", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("it-IT", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function shortId(id: string): string {
  return id.split("-")[0].toUpperCase();
}

function firstName(full: string | null | undefined): string {
  if (!full) return "";
  return full.trim().split(/\s+/)[0] ?? "";
}

/* ──────────────────────────────────────────────────────────────
   Order summary — right column
─────────────────────────────────────────────────────────────── */
function OrderSummary({
  pack,
  selectedWorkshopSlugs,
  amountCents,
  taxCents,
}: {
  pack: AcademyProduct | null;
  selectedWorkshopSlugs: string[];
  amountCents: number;
  taxCents: number | null;
}) {
  const grossCents =
    amountCents > 0 ? amountCents : pack ? getDisplayCents(pack) : 0;
  const split = splitVat(grossCents);
  const taxAmount = taxCents != null && taxCents > 0 ? taxCents : split.vat;
  const netAmount = grossCents - taxAmount;
  const tierLabel = pack ? (TIER_LABEL[pack.slug] ?? pack.name) : "Ordine";
  const itemLabel = pack
    ? pack.type === "bundle"
      ? `Pack ${tierLabel}`
      : pack.name
    : "Prodotto";
  const selectedWorkshops = selectedWorkshopSlugs
    .map((s) => getWorkshopBySlug(s))
    .filter((w): w is NonNullable<ReturnType<typeof getWorkshopBySlug>> =>
      Boolean(w),
    );

  return (
    <div className="grid grid-cols-1 gap-3">
      <div className="rounded-v27-card bg-v27-surface p-5 shadow-v27-ring sm:p-6">
        <h2 className="font-grotesk text-lg font-semibold">Riepilogo ordine</h2>
        <div className="mt-4 grid grid-cols-1 gap-3">
          <div className="flex items-center gap-3">
            {pack && (
              <span className="relative size-11 flex-none overflow-hidden rounded-xl bg-v27-peach">
                <Image
                  src={getProductIcon(pack.slug)}
                  alt={pack.name}
                  fill
                  sizes="44px"
                  className="object-cover"
                />
              </span>
            )}
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">
                {itemLabel}
              </span>
              {pack?.subtitle && (
                <span className="block truncate text-xs text-v27-muted">
                  {pack.subtitle}
                </span>
              )}
            </span>
            <span className="text-sm font-semibold tabular-nums">
              {grossCents > 0 ? formatEur(grossCents) : "—"}
            </span>
          </div>
          {selectedWorkshops.map((w) => (
            <div
              key={w.slug}
              className="flex items-center justify-between gap-3 pl-14 text-sm"
            >
              <span className="min-w-0">
                <span className="block truncate">+ {w.title}</span>
                <span className="block truncate text-xs text-v27-muted">
                  {w.trainerLabel}
                </span>
              </span>
              <span className="flex-none text-xs font-medium text-v27-muted">
                Inclusa
              </span>
            </div>
          ))}
        </div>

        {grossCents > 0 && (
          <div className="mt-5 grid gap-2 border-t border-v27-line pt-5 text-sm">
            <div className="flex justify-between text-v27-muted">
              <span>Imponibile</span>
              <span className="tabular-nums">{formatEur(netAmount, true)}</span>
            </div>
            <div className="flex justify-between text-v27-muted">
              <span>IVA</span>
              <span className="tabular-nums">{formatEur(taxAmount, true)}</span>
            </div>
          </div>
        )}

        <div className="mt-5 flex items-end justify-between gap-4 border-t border-v27-line pt-5">
          <span className="text-sm font-medium">Totale pagato</span>
          <span className="font-grotesk text-[34px] font-semibold leading-none tracking-[-0.02em] tabular-nums">
            {grossCents > 0 ? formatEur(grossCents) : "—"}
          </span>
        </div>
        {grossCents > 0 && (
          <p className="mt-1 text-right text-xs text-v27-muted">IVA inclusa</p>
        )}

        <Link
          href="/account/tickets"
          className={buttonClass("orange", "mt-5 w-full")}
        >
          Vai ai miei ticket <ArrowRight {...ICON} aria-hidden />
        </Link>
        <Link href="/account" className={buttonClass("white", "mt-2 w-full")}>
          Vai al mio account
        </Link>
      </div>

      <ul className="grid gap-2 rounded-v27-card bg-v27-surface p-5 shadow-v27-ring">
        {[
          {
            Icon: Lock,
            title: "Pagamento crittografato",
            desc: "Stripe · standard PCI-DSS Level 1",
          },
          {
            Icon: RotateCcw,
            title: "14 giorni di recesso",
            desc: "Cancellazione gratuita prima dell'inizio",
          },
        ].map(({ Icon, title, desc }) => (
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

/* ──────────────────────────────────────────────────────────────
   Confirmation card — left column top
─────────────────────────────────────────────────────────────── */
function ConfirmationHero({
  order,
  onCopyOrderId,
  copied,
}: {
  order: OrderRow;
  onCopyOrderId: () => void;
  copied: boolean;
}) {
  const paidAt = order.updated_at || order.created_at;
  return (
    <section className="rounded-v27-card bg-v27-ink p-6 text-white sm:p-8">
      <div className="flex items-start gap-4">
        <CircleCheck
          size={36}
          strokeWidth={1.75}
          className="flex-none text-v27-orange"
          aria-hidden
        />
        <div>
          <p className="text-xs font-medium text-v27-orange">
            Pagamento ricevuto
          </p>
          <h2 className="mt-1 font-grotesk text-[26px] font-semibold leading-tight tracking-[-0.02em]">
            Sei dentro. Benvenutə in Lacertosus Academy.
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-white/70">
            Abbiamo ricevuto il pagamento e generato i tuoi ticket QR. Una copia
            della conferma è già nella tua casella email.
          </p>
        </div>
      </div>
      <dl className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className="rounded-xl bg-white/[0.06] p-3">
          <dt className="text-xs text-white/60">Ordine</dt>
          <dd>
            <button
              type="button"
              onClick={onCopyOrderId}
              title="Copia codice ordine"
              className="mt-0.5 inline-flex items-center gap-1.5 font-mono text-sm font-semibold"
            >
              <span>#{shortId(order.id)}</span>
              {copied ? (
                <span className="text-xs font-sans text-v27-orange">
                  Copiato
                </span>
              ) : (
                <Copy size={13} strokeWidth={2.25} aria-hidden />
              )}
            </button>
          </dd>
        </div>
        <div className="rounded-xl bg-white/[0.06] p-3">
          <dt className="text-xs text-white/60">Data</dt>
          <dd className="mt-0.5 text-sm font-semibold">
            {formatDateLong(paidAt)}
            <span className="block text-xs font-normal text-white/60">
              {formatTime(paidAt)}
            </span>
          </dd>
        </div>
        <div className="min-w-0 rounded-xl bg-white/[0.06] p-3">
          <dt className="text-xs text-white/60">Email conferma</dt>
          <dd
            className="mt-0.5 truncate text-sm font-semibold"
            title={order.billing_email ?? ""}
          >
            {order.billing_email ?? "—"}
          </dd>
        </div>
        <div className="rounded-xl bg-white/[0.06] p-3">
          <dt className="text-xs text-white/60">Metodo</dt>
          <dd className="mt-0.5 text-sm font-semibold">
            Stripe
            <span className="block text-xs font-normal text-white/60">
              Pagamento sicuro
            </span>
          </dd>
        </div>
      </dl>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────
   Next steps
─────────────────────────────────────────────────────────────── */
function NextSteps({
  email,
  ticketCount,
}: {
  email: string | null;
  ticketCount: number;
}) {
  const steps = [
    {
      Icon: Mail,
      title: "Controlla la tua email",
      body: email
        ? `Abbiamo inviato la conferma a ${email}. Se non la vedi entro qualche minuto, controlla lo spam.`
        : "Abbiamo inviato la conferma alla tua casella di posta. Se non la vedi entro qualche minuto, controlla lo spam.",
    },
    {
      Icon: QrCode,
      title:
        ticketCount > 0
          ? `${ticketCount} ticket QR pronti nel tuo account`
          : "I tuoi ticket QR saranno pronti a breve",
      body: "Mostra il QR al check-in di ogni weekend. Li trovi sempre nell'area Ticket.",
    },
    {
      Icon: CalendarDays,
      title: "Salva le date in calendario",
      body: "Riceverai una email con calendario e indicazioni operative prima di ogni weekend formativo.",
    },
  ];
  return (
    <section className="rounded-v27-card bg-v27-surface p-5 shadow-v27-ring sm:p-6">
      <h2 className="font-grotesk text-lg font-semibold">Cosa succede ora</h2>
      <ol className="mt-4 grid gap-4">
        {steps.map(({ Icon, title, body }, i) => (
          <li key={title} className="flex gap-4">
            <span className="grid size-10 flex-none place-items-center rounded-xl bg-v27-peach text-v27-orange-ink">
              <Icon size={18} strokeWidth={2.25} aria-hidden />
            </span>
            <span>
              <span className="block text-sm font-semibold">
                <span className="sr-only">{i + 1}. </span>
                {title}
              </span>
              <span className="mt-0.5 block text-sm text-v27-muted">
                {body}
              </span>
            </span>
          </li>
        ))}
      </ol>
      <Link
        href="/calendario?vista=miei"
        className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-v27-orange-ink"
      >
        {/* TODO(copy) */}
        Apri il tuo calendario{" "}
        <ArrowRight size={15} strokeWidth={2.25} aria-hidden />
      </Link>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────
   Deposit balance card — shown after a caparra payment (no tickets yet)
─────────────────────────────────────────────────────────────── */
function DepositBalanceCard({ deadlineIso }: { deadlineIso: string }) {
  const deadline = deadlineIso ? formatDeadline(deadlineIso) : "";
  return (
    <section className="rounded-v27-card bg-v27-peach p-6 ring-2 ring-v27-orange sm:p-8">
      <Tag variant="orange">Prossimo passo · Saldo</Tag>
      <h3 className="mt-4 font-grotesk text-2xl font-semibold tracking-[-0.02em]">
        Completa il saldo per attivare l&apos;iscrizione
      </h3>
      <p className="mt-2 text-[15px] leading-relaxed text-v27-ink/80">
        La caparra blocca il posto ma non genera ancora i ticket. Salda
        l&apos;importo rimanente
        {deadline && (
          <>
            {" "}
            <strong className="font-semibold">entro il {deadline}</strong>
          </>
        )}
        : lo
        sconto di 500€ è già collegato al tuo account e verrà applicato
        automaticamente. Al pagamento riceverai i ticket QR.
      </p>
      <Link href="/account/orders" className={buttonClass("ink", "mt-6")}>
        Completa il saldo <ArrowRight {...ICON} aria-hidden />
      </Link>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────
   Tickets card — list with QR preview
─────────────────────────────────────────────────────────────── */
function TicketsCard({ tickets }: { tickets: TicketRow[] }) {
  const [qrMap, setQrMap] = useState<Record<string, string>>({});

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const map: Record<string, string> = {};
      await Promise.all(
        tickets.map(async (ticket) => {
          map[ticket.id] = await QRCode.toDataURL(ticket.id, {
            width: 240,
            margin: 1,
            color: { dark: "#111111", light: "#ffffff" },
          });
        }),
      );
      if (!cancelled) setQrMap(map);
    })();
    return () => {
      cancelled = true;
    };
  }, [tickets]);

  return (
    <section className="rounded-v27-card bg-v27-surface p-5 shadow-v27-ring sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-grotesk text-lg font-semibold">
          I tuoi ticket · {tickets.length}
        </h2>
        <Link
          href="/account/tickets"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-v27-orange-ink"
        >
          Vedi tutti <ArrowRight size={15} strokeWidth={2.25} aria-hidden />
        </Link>
      </div>
      {tickets.length === 0 ? (
        <p className="mt-4 flex items-center gap-3 rounded-xl bg-v27-canvas p-4 text-sm text-v27-muted">
          <LoaderCircle
            size={18}
            strokeWidth={2.25}
            className="flex-none motion-safe:animate-spin"
            aria-hidden
          />
          Generazione ticket in corso. Compariranno qui e nella tua area Ticket
          entro pochi secondi.
        </p>
      ) : (
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {tickets.map((ticket) => {
            const course = getCourseBySlug(ticket.course_id ?? "");
            const product = ticket.course_id
              ? getPackBySlug(ticket.course_id)
              : null;
            const title =
              course?.title ?? product?.name ?? ticket.course_id ?? "Ticket";
            const subtitle = course?.subtitle ?? product?.subtitle ?? "";
            const dataUrl = qrMap[ticket.id];
            return (
              <li
                key={ticket.id}
                className="flex items-center gap-3 rounded-xl bg-v27-canvas p-3"
              >
                {dataUrl ? (
                  <Image
                    src={dataUrl}
                    alt={`QR ${title}`}
                    width={240}
                    height={240}
                    unoptimized
                    className="size-16 flex-none rounded-lg bg-white p-1 [image-rendering:pixelated]"
                  />
                ) : (
                  <span className="grid size-16 flex-none place-items-center rounded-lg bg-white text-xs text-v27-muted">
                    QR…
                  </span>
                )}
                <span className="min-w-0">
                  <span className="block text-xs text-v27-orange-ink">
                    Lacertosus Academy
                  </span>
                  <span
                    className="block truncate text-sm font-semibold"
                    title={title}
                  >
                    {title}
                  </span>
                  {subtitle && (
                    <span
                      className="block truncate text-xs text-v27-muted"
                      title={subtitle}
                    >
                      {subtitle}
                    </span>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────
   Loading / error full-screen states
─────────────────────────────────────────────────────────────── */
function FullScreenState({
  variant,
  onRetry,
}: {
  variant: "loading" | "polling" | "missing" | "notfound";
  onRetry?: () => void;
}) {
  const messages: Record<typeof variant, { title: string; body: string }> = {
    loading: {
      title: "Carico la conferma…",
      body: "Recupero i dettagli del tuo ordine.",
    },
    polling: {
      title: "Stiamo confermando il pagamento…",
      body: "Stripe ci sta notificando l'incasso. Di solito impiega meno di 10 secondi.",
    },
    missing: {
      title: "Sessione non trovata",
      body: "Apri questa pagina solo dopo aver completato il checkout. Nel frattempo controlla la tua area account.",
    },
    notfound: {
      title: "Ordine non trovato",
      body: "Non vediamo ancora l'ordine collegato a questa sessione. Riprova tra qualche secondo o vai ai tuoi ordini.",
    },
  };
  const { title, body } = messages[variant];
  const isWaiting = variant === "loading" || variant === "polling";

  return (
    <div data-design="v27" className="text-v27-ink">
      <div className={`${CONTAINER} pb-24 pt-12`}>
        <div
          role={isWaiting ? "status" : undefined}
          className="mx-auto max-w-[640px] rounded-v27-panel bg-v27-surface p-8 shadow-v27-ring sm:p-12"
        >
          <span className="grid size-14 place-items-center rounded-2xl bg-v27-peach text-v27-orange-ink">
            {isWaiting ? (
              <LoaderCircle
                size={26}
                strokeWidth={2.25}
                className="motion-safe:animate-spin"
                aria-hidden
              />
            ) : (
              <SearchX size={26} strokeWidth={2.25} aria-hidden />
            )}
          </span>
          <div className="mt-6">
            <Tag>Conferma ordine</Tag>
          </div>
          <h1 className={display("mt-4 text-[clamp(30px,4vw,44px)]")}>
            {title}
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-v27-muted">
            {body}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className={buttonClass("ink")}
              >
                Riprova
              </button>
            )}
            <Link href="/account/orders" className={buttonClass("white")}>
              Vai ai miei ordini
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────
   Main
─────────────────────────────────────────────────────────────── */
const POLL_INTERVAL_MS = 1500;
const POLL_TIMEOUT_MS = 25000;

export function ConfermaContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  const [order, setOrder] = useState<OrderRow | null>(null);
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [phase, setPhase] = useState<
    "loading" | "polling" | "missing" | "notfound" | "ready"
  >(sessionId ? "loading" : "missing");
  const [copied, setCopied] = useState(false);
  const [balanceDeadline, setBalanceDeadline] = useState("");

  // Balance deadline of the order's own edition.
  const orderEdition = order ? editionOf(order.edition) : null;
  useEffect(() => {
    if (!orderEdition) return;
    let cancelled = false;
    loadCatalog(createClient())
      .then((c) => {
        if (!cancelled)
          setBalanceDeadline(
            getEditionSettings(c, orderEdition).depositBalance ?? "",
          );
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [orderEdition]);

  const startedAtRef = useRef<number>(Date.now());

  useEffect(() => {
    if (!sessionId) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    async function tick() {
      const supabase = createClient();
      const { data: orderRow } = await supabase
        .from("orders")
        // "*": `edition` only exists once migration 034 is applied.
        .select("*")
        .eq("stripe_checkout_session_id", sessionId)
        .maybeSingle();

      if (cancelled) return;

      if (!orderRow) {
        if (Date.now() - startedAtRef.current > POLL_TIMEOUT_MS) {
          setPhase("notfound");
          return;
        }
        setPhase("polling");
        timer = setTimeout(tick, POLL_INTERVAL_MS);
        return;
      }

      const typed = orderRow as unknown as OrderRow;
      setOrder(typed);

      if (typed.status === "paid") {
        const { data: ticketRows } = await supabase
          .from("tickets")
          .select("id, course_id, is_used, qr_image_url")
          .eq("order_id", typed.id)
          .order("created_at", { ascending: true });
        if (!cancelled) {
          setTickets((ticketRows as unknown as TicketRow[]) ?? []);
          setPhase("ready");
        }
        return;
      }

      // Order exists but webhook hasn't flipped to paid yet → keep polling
      if (Date.now() - startedAtRef.current > POLL_TIMEOUT_MS) {
        // Show whatever we have anyway — webhook may be delayed
        setPhase("ready");
        return;
      }
      setPhase("polling");
      timer = setTimeout(tick, POLL_INTERVAL_MS);
    }

    tick();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [sessionId]);

  const pack = useMemo(() => {
    if (!order?.pack_id) return null;
    return getPackBySlug(order.pack_id) ?? null;
  }, [order?.pack_id]);

  async function handleCopyOrderId() {
    if (!order) return;
    try {
      await navigator.clipboard?.writeText(order.id);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  }

  // ── Early states ─────────────────────────────────────────────
  if (phase === "missing") return <FullScreenState variant="missing" />;
  if (phase === "loading") return <FullScreenState variant="loading" />;
  if (phase === "polling" && !order)
    return <FullScreenState variant="polling" />;
  if (phase === "notfound")
    return (
      <FullScreenState
        variant="notfound"
        onRetry={() => {
          startedAtRef.current = Date.now();
          setPhase("loading");
        }}
      />
    );

  if (!order) return <FullScreenState variant="loading" />;

  const customerName = firstName(order.billing_name);
  const selectedWorkshopSlugs = order.selected_workshop_ids ?? [];
  const isPolling = phase === "polling";
  const isDeposit = order.payment_plan === "deposit";

  return (
    <div data-design="v27" className="text-v27-ink">
      <div className={`${CONTAINER} pb-24 pt-6 lg:pt-10`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/account"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-v27-muted hover:text-v27-ink"
          >
            <ArrowLeft size={15} strokeWidth={2.25} aria-hidden /> Vai al tuo
            account
          </Link>
          <CheckoutSteps active={3} />
          <span className="hidden items-center gap-1.5 text-xs font-medium text-v27-muted sm:inline-flex">
            <Check size={14} strokeWidth={2.5} aria-hidden /> Confermato
          </span>
        </div>

        <header className="mt-8 max-w-[760px]">
          <Tag>Ordine confermato · #{shortId(order.id)}</Tag>
          <h1 className={display("mt-4 text-[clamp(34px,4.6vw,60px)]")}>
            {customerName ? `Grazie ${customerName}.` : "Grazie."}{" "}
            <Mark>
              {isDeposit
                ? "Il tuo posto è bloccato."
                : "Il tuo posto è confermato."}
            </Mark>
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-v27-muted">
            {isDeposit
              ? `Abbiamo ricevuto la caparra di 500€${
                  pack
                    ? ` per il Pack ${TIER_LABEL[pack.slug] ?? pack.name}`
                    : ""
                }. L'iscrizione si attiva al saldo dell'importo rimanente: lo completi quando vuoi dalla tua area riservata.`
              : pack
                ? `Hai acquistato il ${
                    pack.type === "bundle"
                      ? `Pack ${TIER_LABEL[pack.slug] ?? pack.name}`
                      : pack.name
                  }. Sotto trovi i dettagli, i tuoi ticket e i prossimi passi.`
                : "Sotto trovi i dettagli del tuo ordine, i tuoi ticket e i prossimi passi."}
          </p>
        </header>

        {isPolling && (
          <p
            role="status"
            className="mt-6 flex items-center gap-3 rounded-v27-tile bg-v27-peach px-4 py-3 text-sm"
          >
            <LoaderCircle
              size={18}
              strokeWidth={2.25}
              className="flex-none text-v27-orange-ink motion-safe:animate-spin"
              aria-hidden
            />
            {isDeposit
              ? "Stiamo finalizzando il pagamento con Stripe — un momento. Puoi rimanere su questa pagina."
              : "Stiamo finalizzando il pagamento con Stripe — i ticket compariranno tra pochi secondi. Puoi rimanere su questa pagina."}
          </p>
        )}

        <div className="mt-8 grid grid-cols-1 items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-8">
          <div className="grid min-w-0 grid-cols-1 gap-4">
            <ConfirmationHero
              order={order}
              onCopyOrderId={handleCopyOrderId}
              copied={copied}
            />
            {isDeposit ? (
              <DepositBalanceCard deadlineIso={balanceDeadline} />
            ) : (
              <>
                <TicketsCard tickets={tickets} />
                <NextSteps
                  email={order.billing_email}
                  ticketCount={tickets.length}
                />
              </>
            )}
            <p className="rounded-v27-card bg-v27-surface p-5 text-sm leading-relaxed text-v27-muted shadow-v27-ring">
              <span className="font-semibold text-v27-ink">
                Hai bisogno di aiuto?
              </span>{" "}
              Scrivici a{" "}
              <a
                href="mailto:academy@lacertosus.com"
                className="font-semibold text-v27-orange-ink underline underline-offset-2"
              >
                academy@lacertosus.com
              </a>{" "}
              citando il codice ordine{" "}
              <span className="font-mono font-semibold text-v27-ink">
                #{shortId(order.id)}
              </span>
              . Ti rispondiamo entro 24h lavorative.
            </p>
          </div>
          <aside className="min-w-0 md:sticky md:top-28">
            <OrderSummary
              pack={pack}
              selectedWorkshopSlugs={selectedWorkshopSlugs}
              amountCents={order.amount_cents}
              taxCents={order.tax_cents}
            />
          </aside>
        </div>
      </div>
    </div>
  );
}
