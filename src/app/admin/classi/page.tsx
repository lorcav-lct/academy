"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  getBundles,
  getProductBySlug,
  getMasterclassProducts,
} from "@/lib/constants/packs";
import { ChevronDown, Search, User, Users } from "lucide-react";
import { COHORTS } from "@/lib/constants/edition";
import { runningCohort, todayInRome } from "@/lib/constants/calendar";
import { editionOf } from "@/lib/catalog/catalog";
import { cn } from "@/lib/utils";
import { Mark } from "@/components/v27/ui";
import {
  AccountHeader,
  Banner,
  ChipButton,
  inputClass,
  LoadingState,
  pillClass,
} from "@/components/v27/panel-ui";

// ─── Static class definitions (from content constants) ──────────────────────
const PERCORSO_KEY = "percorso";
const BUNDLES = getBundles(); // START · PRO · ELITE
const TIER_SLUGS = BUNDLES.map((b) => b.slug);
const MASTERCLASSES = getMasterclassProducts().filter(
  (p) => p.slug !== "sostieni-progetto",
);
const MASTERCLASS_SLUGS = new Set(MASTERCLASSES.map((m) => m.slug));

const tierLabel = (slug: string): string =>
  getProductBySlug(slug)?.name ?? slug.toUpperCase();

interface ClassDef {
  key: string;
  title: string;
  subtitle: string;
}

const CLASS_DEFS: ClassDef[] = [
  {
    key: PERCORSO_KEY,
    title: "Percorso Academy",
    subtitle: `Tutti i Pack · ${BUNDLES.map((b) => b.name).join(" · ")}`,
  },
  ...MASTERCLASSES.map((m) => ({
    key: m.slug,
    title: m.name,
    subtitle: m.subtitle ?? "Masterclass",
  })),
];

// ─── Data shapes ────────────────────────────────────────────────────────────
interface ProfileRef {
  full_name: string | null;
  email: string | null;
  phone: string | null;
  fiscal_code: string | null;
}
interface TicketRow {
  user_id: string;
  course_id: string;
  /** Absent until migration 034 is applied (= edition 01). */
  edition?: string | null;
  is_used: boolean;
  created_at: string;
  orders: { is_test: boolean } | null;
  profiles: ProfileRef | null;
}
interface DepositRow {
  user_id: string;
  edition?: string | null;
  pack_id: string | null;
  selected_workshop_ids: unknown;
  is_test: boolean;
  created_at: string;
  balance_order_id: string | null;
  settled_externally: boolean | null;
  profiles: ProfileRef | null;
}

interface Member {
  userId: string;
  name: string;
  email: string;
  phone: string | null;
  fiscalCode: string | null;
  tier: string | null;
  isDeposit: boolean;
  ticketUsed: boolean;
  joinedAt: string;
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((s) => s[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function AdminClassiPage() {
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [deposits, setDeposits] = useState<DepositRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [showTest, setShowTest] = useState(false);
  // Classes are per edition: the same pack/masterclass in two years = two classes.
  const [edition, setEdition] = useState(
    () => runningCohort(todayInRome()).number,
  );
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const [
        { data: ticketData, error: ticketError },
        { data: depositData, error: depositError },
      ] = await Promise.all([
        supabase.from("tickets").select(
          // tickets has two FKs to profiles (user_id, scanned_by): the embed
          // must name the relationship or PostgREST fails with PGRST201.
          // "*": `edition` only exists once migration 034 is applied.
          "*, orders(is_test), profiles!tickets_user_id_fkey(full_name, email, phone, fiscal_code)",
        ),
        supabase
          .from("orders")
          .select("*, profiles(full_name, email, phone, fiscal_code)")
          .eq("payment_plan", "deposit")
          .eq("status", "paid"),
      ]);
      if (ticketData) setTickets(ticketData as unknown as TicketRow[]);
      if (depositData) setDeposits(depositData as unknown as DepositRow[]);
      // Surface query failures: a silent error here renders an empty roster
      // that looks like "nobody enrolled".
      const failure = ticketError ?? depositError;
      setLoadError(failure ? failure.message : null);
      setLoading(false);
    }
    load();
  }, []);

  // Build members grouped by class key. Confirmed (ticket) members are added
  // first so they win the per-class dedupe over a still-open caparra.
  const membersByClass = useMemo(() => {
    const out: Record<string, Member[]> = {};
    const seen: Record<string, Set<string>> = {};

    const add = (key: string, m: Member) => {
      const set = (seen[key] ??= new Set());
      if (set.has(m.userId)) return;
      set.add(m.userId);
      (out[key] ??= []).push(m);
    };

    const build = (
      p: ProfileRef | null,
      userId: string,
      extra: Pick<Member, "tier" | "isDeposit" | "ticketUsed" | "joinedAt">,
    ): Member => ({
      userId,
      name: p?.full_name?.trim() || p?.email || "Utente",
      email: p?.email || "",
      phone: p?.phone ?? null,
      fiscalCode: p?.fiscal_code ?? null,
      ...extra,
    });

    for (const t of tickets) {
      if (!showTest && t.orders?.is_test) continue;
      if (editionOf(t.edition) !== edition) continue;
      const slug = t.course_id;
      if (TIER_SLUGS.includes(slug)) {
        add(
          PERCORSO_KEY,
          build(t.profiles, t.user_id, {
            tier: tierLabel(slug),
            isDeposit: false,
            ticketUsed: t.is_used,
            joinedAt: t.created_at,
          }),
        );
      } else if (MASTERCLASS_SLUGS.has(slug)) {
        add(
          slug,
          build(t.profiles, t.user_id, {
            tier: null,
            isDeposit: false,
            ticketUsed: t.is_used,
            joinedAt: t.created_at,
          }),
        );
      }
    }

    for (const d of deposits) {
      if (!showTest && d.is_test) continue;
      if (editionOf(d.edition) !== edition) continue;
      if (d.balance_order_id || d.settled_externally) continue; // already ticketed
      if (d.pack_id && TIER_SLUGS.includes(d.pack_id)) {
        add(
          PERCORSO_KEY,
          build(d.profiles, d.user_id, {
            tier: tierLabel(d.pack_id),
            isDeposit: true,
            ticketUsed: false,
            joinedAt: d.created_at,
          }),
        );
      }
      const sel = Array.isArray(d.selected_workshop_ids)
        ? (d.selected_workshop_ids as unknown[]).filter(
            (s): s is string => typeof s === "string",
          )
        : [];
      for (const slug of sel) {
        if (!MASTERCLASS_SLUGS.has(slug)) continue;
        add(
          slug,
          build(d.profiles, d.user_id, {
            tier: null,
            isDeposit: true,
            ticketUsed: false,
            joinedAt: d.created_at,
          }),
        );
      }
    }

    for (const key of Object.keys(out)) {
      out[key].sort((a, b) => a.name.localeCompare(b.name, "it"));
    }
    return out;
  }, [tickets, deposits, showTest, edition]);

  const q = search.trim().toLowerCase();
  const filterMembers = (members: Member[]) =>
    q
      ? members.filter(
          (m) =>
            m.name.toLowerCase().includes(q) ||
            m.email.toLowerCase().includes(q) ||
            (m.fiscalCode?.toLowerCase().includes(q) ?? false),
        )
      : members;

  const totalMembers = useMemo(() => {
    const ids = new Set<string>();
    Object.values(membersByClass).forEach((list) =>
      list.forEach((m) => ids.add(m.userId)),
    );
    return ids.size;
  }, [membersByClass]);

  function toggle(key: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  return (
    <div className="grid min-w-0 gap-6">
      <AccountHeader
        eyebrow="Gestione"
        title={<Mark>Classi.</Mark>}
        lead={
          <>
            Edizione {COHORTS.find((c) => c.number === edition)?.label} ·{" "}
            {CLASS_DEFS.length} classi · {totalMembers} iscritti{" "}
            {showTest ? "(test inclusi)" : "live"}
          </>
        }
        aside={
          <button
            onClick={() => setShowTest((v) => !v)}
            aria-pressed={showTest}
            className={cn(
              pillClass("light"),
              "h-11",
              showTest && "bg-amber-100 text-amber-900",
            )}
            title={
              showTest
                ? "Nascondi iscritti da ordini test"
                : "Mostra anche iscritti da ordini test"
            }
          >
            {showTest ? "Test ON" : "Test OFF"}
          </button>
        }
      />

      <div className="flex flex-wrap gap-2" role="group" aria-label="Edizione">
        {COHORTS.map((c) => (
          <ChipButton
            key={c.number}
            active={c.number === edition}
            onClick={() => setEdition(c.number)}
          >
            {c.label}
          </ChipButton>
        ))}
      </div>

      <div className="relative">
        <Search
          size={16}
          strokeWidth={2.25}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-v27-muted"
          aria-hidden
        />
        <label htmlFor="classi-search" className="sr-only">
          Cerca un iscritto
        </label>
        <input
          id="classi-search"
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cerca un iscritto per nome, email o codice fiscale..."
          className={cn(inputClass, "bg-v27-surface pl-10")}
        />
      </div>

      {loadError && (
        <Banner tone="error">
          Errore nel caricamento dei roster: {loadError}
        </Banner>
      )}

      {loading ? (
        <LoadingState label="Caricamento…" />
      ) : (
        <ul className="grid gap-3">
          {CLASS_DEFS.map((cls) => {
            const all = membersByClass[cls.key] ?? [];
            const members = filterMembers(all);
            const depositCount = members.filter((m) => m.isDeposit).length;
            const open =
              expanded.has(cls.key) || (q.length > 0 && members.length > 0);
            const isPercorso = cls.key === PERCORSO_KEY;

            return (
              <li
                key={cls.key}
                className={cn(
                  "overflow-hidden rounded-v27-card bg-v27-surface shadow-v27-ring",
                  isPercorso && "ring-2 ring-v27-orange",
                )}
              >
                <button
                  onClick={() => toggle(cls.key)}
                  aria-expanded={open}
                  className="flex w-full items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-v27-canvas"
                >
                  <span
                    className={cn(
                      "grid size-10 shrink-0 place-items-center rounded-xl",
                      isPercorso
                        ? "bg-v27-orange text-v27-ink"
                        : "bg-v27-canvas text-v27-muted",
                    )}
                  >
                    <Users size={18} strokeWidth={2.25} aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">
                      {cls.title}
                    </span>
                    <span className="block truncate text-xs text-v27-muted">
                      {cls.subtitle}
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2">
                    {depositCount > 0 && (
                      <span className="rounded-v27-tag bg-v27-peach px-2.5 py-1 text-xs font-medium text-v27-orange-ink">
                        {depositCount} caparra
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-v27-canvas px-2.5 py-1 text-xs font-semibold tabular-nums">
                      {members.length}
                      <User size={13} strokeWidth={2.25} aria-hidden />
                      <span className="sr-only">iscritti</span>
                    </span>
                    <ChevronDown
                      size={18}
                      strokeWidth={2.25}
                      className={cn(
                        "text-v27-muted transition-transform",
                        open && "rotate-180",
                      )}
                      aria-hidden
                    />
                  </span>
                </button>

                {open && (
                  <div className="border-t border-v27-line">
                    {members.length === 0 ? (
                      <p className="px-5 py-6 text-center text-sm text-v27-muted">
                        Nessun iscritto{q ? " corrisponde alla ricerca" : ""}.
                      </p>
                    ) : (
                      <ul className="divide-y divide-v27-line">
                        {members.map((m) => (
                          <li
                            key={`${cls.key}-${m.userId}`}
                            className="flex items-start gap-3 px-5 py-3"
                          >
                            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-v27-ink text-xs font-semibold text-v27-orange">
                              {initials(m.name) || (
                                <User
                                  size={15}
                                  strokeWidth={2.25}
                                  aria-hidden
                                />
                              )}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <p className="font-semibold">{m.name}</p>
                                {isPercorso && m.tier && (
                                  <span className="rounded-full bg-v27-ink px-2 py-0.5 text-[10px] font-medium uppercase text-white">
                                    {m.tier}
                                  </span>
                                )}
                                {m.isDeposit && (
                                  <span className="rounded-full bg-v27-peach px-2 py-0.5 text-[10px] font-medium text-v27-orange-ink">
                                    Caparra
                                  </span>
                                )}
                                {m.ticketUsed && (
                                  <span className="rounded-full bg-v27-canvas px-2 py-0.5 text-[10px] font-medium text-v27-muted">
                                    Ticket usato
                                  </span>
                                )}
                              </div>
                              <div className="mt-0.5 flex flex-wrap items-center gap-x-4 gap-y-0.5 text-xs text-v27-muted">
                                {m.email && <span>{m.email}</span>}
                                {m.phone && (
                                  <span className="tabular-nums">
                                    {m.phone}
                                  </span>
                                )}
                                {m.fiscalCode && (
                                  <span className="font-mono uppercase">
                                    {m.fiscalCode}
                                  </span>
                                )}
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
