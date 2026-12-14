"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import QRCode from "qrcode";
import { createClient } from "@/lib/supabase/client";
import {
  getCourseLabel,
  getCourseSubtitle,
  getCourseDates,
} from "@/lib/utils/account";
import {
  CalendarDays,
  Check,
  Copy,
  Maximize2,
  Minimize2,
  QrCode,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Mark } from "@/components/v27/ui";
import {
  AccountHeader,
  EmptyState,
  LoadingState,
  pillClass,
  StatusTag,
} from "@/components/v27/panel-ui";

import { editionLabel } from "@/lib/catalog/catalog";
interface Ticket {
  id: string;
  is_used: boolean;
  course_id: string | null;
  /** Absent until migration 034 is applied (= edition 01). */
  edition?: string | null;
  orders: { status: string } | null;
}

type Filter = "all" | "valid" | "used";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "Tutti" },
  { id: "valid", label: "Validi" },
  { id: "used", label: "Utilizzati" },
];

export default function TicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [qrMap, setQrMap] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>("all");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from("tickets")
        // "*": `edition` only exists once migration 034 is applied.
        .select("*, orders(status)")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (data) {
        const list = (data as unknown as Ticket[]).filter(
          (t) => t.orders?.status === "paid",
        );
        setTickets(list);

        const map: Record<string, string> = {};
        await Promise.all(
          list.map(async (t) => {
            map[t.id] = await QRCode.toDataURL(t.id, {
              width: 320,
              margin: 1,
              color: { dark: "#1a1a1a", light: "#ffffff" },
            });
          }),
        );
        setQrMap(map);
      }
      setLoading(false);
    }
    load();
  }, []);

  /** Enlarge the QR in place (no overlay) and bring it into view. */
  function toggleExpanded(id: string) {
    setExpanded((cur) => {
      const next = cur === id ? null : id;
      if (next) {
        requestAnimationFrame(() =>
          document
            .getElementById(`ticket-${next}`)
            ?.scrollIntoView({ behavior: "smooth", block: "start" }),
        );
      }
      return next;
    });
  }

  const counts = useMemo(
    () => ({
      all: tickets.length,
      valid: tickets.filter((t) => !t.is_used).length,
      used: tickets.filter((t) => t.is_used).length,
    }),
    [tickets],
  );

  const filtered = useMemo(() => {
    if (filter === "valid") return tickets.filter((t) => !t.is_used);
    if (filter === "used") return tickets.filter((t) => t.is_used);
    return tickets;
  }, [tickets, filter]);

  async function copyId(id: string) {
    await navigator.clipboard?.writeText(id);
    setCopied(id);
    setTimeout(() => setCopied((c) => (c === id ? null : c)), 1500);
  }

  if (loading) {
    return <LoadingState label="Caricamento ticket…" />;
  }

  return (
    <div className="grid min-w-0 gap-6">
      <AccountHeader
        eyebrow="Accesso ai corsi"
        title={
          <>
            I miei <Mark>ticket.</Mark>
          </>
        }
        // TODO(copy) — second sentence adapted: the QR now enlarges in place.
        lead="Mostra il QR code al check-in di corsi e masterclass. Tocca «Ingrandisci» per mostrarlo a tutta larghezza e facilitarne la scansione."
      />

      {tickets.length === 0 ? (
        <div className="rounded-v27-card bg-v27-surface shadow-v27-ring">
          <EmptyState
            icon={QrCode}
            title="Nessun ticket ancora"
            description="Una volta completato un acquisto, qui troverai i ticket QR per accedere a corsi e masterclass."
            ctaLabel="Esplora i Pack"
            ctaHref="/pack"
          />
        </div>
      ) : (
        <>
          <div
            role="group"
            aria-label="Filtra ticket"
            className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0"
          >
            {FILTERS.map((f) => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  onClick={() => setFilter(f.id)}
                  aria-pressed={active}
                  className={cn(
                    "inline-flex h-10 flex-none items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors",
                    active
                      ? "bg-v27-ink text-white"
                      : "bg-v27-surface shadow-v27-ring hover:bg-v27-peach",
                  )}
                >
                  {f.label}
                  <span
                    className={cn(
                      "rounded-full px-1.5 text-xs tabular-nums",
                      active ? "bg-white/15" : "bg-v27-canvas text-v27-muted",
                    )}
                  >
                    {counts[f.id]}
                  </span>
                </button>
              );
            })}
          </div>

          {filtered.length === 0 ? (
            <p className="rounded-v27-card bg-v27-surface p-10 text-center text-sm text-v27-muted shadow-v27-ring">
              Nessun ticket in questa categoria.
            </p>
          ) : (
            <ul className="grid gap-3 md:grid-cols-2">
              {filtered.map((ticket) => {
                const dates = getCourseDates(ticket.course_id);
                const used = ticket.is_used;
                const big = expanded === ticket.id && !used;
                const qr = qrMap[ticket.id];
                return (
                  <li
                    key={ticket.id}
                    id={`ticket-${ticket.id}`}
                    className={cn(
                      "scroll-mt-28 overflow-hidden rounded-v27-card bg-v27-surface shadow-v27-ring",
                      big && "md:col-span-2",
                      used && "opacity-70",
                    )}
                  >
                    <div className="flex items-start justify-between gap-3 border-b border-dashed border-v27-line p-5 sm:p-6">
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-v27-orange-ink">
                          Lacertosus Academy
                          {ticket.edition !== undefined &&
                            ` · Edizione ${editionLabel(ticket.edition)}`}
                        </p>
                        <h2 className="mt-1 font-grotesk text-xl font-semibold tracking-[-0.01em]">
                          {getCourseLabel(ticket.course_id)}
                        </h2>
                        {getCourseSubtitle(ticket.course_id) && (
                          <p className="mt-0.5 text-sm text-v27-muted">
                            {getCourseSubtitle(ticket.course_id)}
                          </p>
                        )}
                        {dates.length > 0 && (
                          <p className="mt-3 flex items-start gap-2 text-sm">
                            <CalendarDays
                              size={16}
                              strokeWidth={2.25}
                              className="mt-0.5 flex-none text-v27-orange-ink"
                              aria-hidden
                            />
                            {dates.join(" · ")}
                          </p>
                        )}
                      </div>
                      <StatusTag
                        status={used ? "cancelled" : "paid"}
                        label={used ? "Utilizzato" : "Valido"}
                      />
                    </div>

                    <div
                      className={cn(
                        "grid gap-5 p-5 sm:p-6",
                        big
                          ? "justify-items-center text-center"
                          : "grid-cols-[auto_1fr] items-center",
                      )}
                    >
                      {qr && (
                        <Image
                          src={qr}
                          alt={`QR code del ticket ${getCourseLabel(ticket.course_id)}`}
                          width={320}
                          height={320}
                          unoptimized
                          className={cn(
                            "rounded-xl bg-white p-2 shadow-v27-ring [image-rendering:pixelated]",
                            big ? "w-[min(100%,420px)]" : "size-28 sm:size-32",
                            used && "grayscale",
                          )}
                        />
                      )}
                      <div className={cn("min-w-0", big && "max-w-[420px]")}>
                        {big && (
                          // TODO(copy)
                          <p className="mb-3 text-sm text-v27-muted">
                            Mostra al check-in · alza la luminosità dello
                            schermo per una scansione più rapida.
                          </p>
                        )}
                        <p className="text-xs text-v27-muted">Codice ticket</p>
                        <button
                          onClick={() => copyId(ticket.id)}
                          className="mt-0.5 inline-flex max-w-full items-center gap-1.5 font-mono text-[13px] text-v27-muted hover:text-v27-ink"
                          aria-label="Copia codice ticket"
                        >
                          <span className={big ? "break-all" : "truncate"}>
                            {ticket.id}
                          </span>
                          {copied === ticket.id ? (
                            <Check
                              size={13}
                              strokeWidth={2.5}
                              className="flex-none text-emerald-600"
                              aria-hidden
                            />
                          ) : (
                            <Copy
                              size={13}
                              strokeWidth={2.25}
                              className="flex-none"
                              aria-hidden
                            />
                          )}
                        </button>
                        {!used && qr && (
                          <button
                            onClick={() => toggleExpanded(ticket.id)}
                            aria-expanded={big}
                            className={cn(
                              pillClass(big ? "light" : "ink"),
                              "mt-4",
                            )}
                          >
                            {big ? (
                              <>
                                <Minimize2
                                  size={14}
                                  strokeWidth={2.25}
                                  aria-hidden
                                />{" "}
                                Riduci
                              </>
                            ) : (
                              <>
                                <Maximize2
                                  size={14}
                                  strokeWidth={2.25}
                                  aria-hidden
                                />{" "}
                                Ingrandisci
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
