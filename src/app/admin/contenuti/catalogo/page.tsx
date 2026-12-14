"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, RefreshCw } from "lucide-react";
import { COHORTS, EDITION } from "@/lib/constants/edition";
import type { AcademyProduct } from "@/lib/constants/packs";
import {
  FIPE_SLUG,
  MANAGED_PRODUCTS,
  getEditionSettings,
  getOffer,
  type Catalog,
} from "@/lib/catalog/catalog";
import { cn } from "@/lib/utils";
import { buttonClass, Mark } from "@/components/v27/ui";
import {
  AccountHeader,
  BackLink,
  Banner,
  ChipButton,
  inputClass,
  labelClass,
  LoadingState,
  Panel,
  pillClass,
  Switch,
} from "@/components/v27/panel-ui";
import {
  OfferRow,
  fromDraft,
  toDraft,
  type OfferDraft,
} from "./_components/offer-row";

interface SettingsDraft {
  packPurchase: string;
  depositPurchase: string;
  depositBalance: string;
  depositEnabled: boolean;
}

const GROUPS: { title: string; match: (p: AcademyProduct) => boolean }[] = [
  { title: "Pack", match: (p) => p.type === "bundle" },
  { title: "Personal Trainer FIPE", match: (p) => p.slug === FIPE_SLUG },
  {
    title: "Masterclass",
    match: (p) => p.type === "workshop" && !p.international,
  },
  {
    title: "Masterclass International",
    match: (p) => p.type === "workshop" && !!p.international,
  },
];

const DEADLINES: {
  key: keyof Omit<SettingsDraft, "depositEnabled">;
  label: string;
  hint: string;
}[] = [
  {
    key: "packPurchase",
    label: "Acquisto pack",
    hint: "Ultimo giorno per comprare un pack",
  },
  {
    key: "depositPurchase",
    label: "Acquisto con caparra",
    hint: "Ultimo giorno per bloccare il posto con 500€",
  },
  {
    key: "depositBalance",
    label: "Saldo caparra",
    hint: "Ultimo giorno per saldare una caparra",
  },
];

export default function CatalogPage() {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [role, setRole] = useState("");
  const [edition, setEdition] = useState(EDITION.number);
  const [offers, setOffers] = useState<Record<string, OfferDraft>>({});
  const [settings, setSettings] = useState<SettingsDraft | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState("");

  const fillDrafts = useCallback((c: Catalog, e: string) => {
    setOffers(
      Object.fromEntries(
        MANAGED_PRODUCTS.map((p) => [p.slug, toDraft(getOffer(c, e, p.slug))]),
      ),
    );
    const s = getEditionSettings(c, e);
    setSettings({
      packPurchase: s.packPurchase ?? "",
      depositPurchase: s.depositPurchase ?? "",
      depositBalance: s.depositBalance ?? "",
      depositEnabled: s.depositEnabled,
    });
    setDirty(false);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const res = await fetch("/api/admin/catalog", { cache: "no-store" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || "Errore caricamento catalogo");
      setLoading(false);
      return;
    }
    setCatalog(data.catalog);
    setRole(data.role ?? "");
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (catalog) fillDrafts(catalog, edition);
  }, [catalog, edition, fillDrafts]);

  const onSaleCount = useMemo(
    () =>
      Object.fromEntries(
        COHORTS.map((c) => [
          c.number,
          catalog?.offers.filter((o) => o.edition === c.number && o.onSale)
            .length ?? 0,
        ]),
      ),
    [catalog],
  );

  const readOnly = catalog?.source !== "db";
  const canEdit = role === "admin" && !readOnly;

  function switchEdition(next: string) {
    if (next === edition) return;
    if (
      dirty &&
      !window.confirm(
        "Hai modifiche non salvate. Cambiare edizione e perderle?",
      )
    ) {
      return;
    }
    setEdition(next);
  }

  async function save() {
    if (!canEdit || !settings) return;
    setError("");
    let payloadOffers;
    try {
      payloadOffers = MANAGED_PRODUCTS.map((p) => fromDraft(p, offers[p.slug]));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Dati non validi");
      return;
    }
    setSaving(true);
    const res = await fetch("/api/admin/catalog", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        edition,
        settings: {
          packPurchase: settings.packPurchase || null,
          depositPurchase: settings.depositPurchase || null,
          depositBalance: settings.depositBalance || null,
          depositEnabled: settings.depositEnabled,
        },
        offers: payloadOffers,
      }),
    });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) {
      setError(data.error || "Errore salvataggio");
      return;
    }
    setCatalog(data.catalog);
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  }

  const cohort = COHORTS.find((c) => c.number === edition);

  return (
    <div className="grid min-w-0 gap-6 lg:gap-8">
      <BackLink href="/admin/contenuti">Contenuti</BackLink>
      <AccountHeader
        eyebrow="Catalogo"
        title={
          <>
            Prodotti per <Mark>annualità.</Mark>
          </>
        }
        lead="Per ogni edizione decidi cosa è in vendita, a che prezzo e in che date. Un pack di un'edizione propone solo le masterclass della stessa edizione."
        aside={
          <button onClick={load} className={cn(pillClass("light"), "h-11")}>
            <RefreshCw size={15} strokeWidth={2.25} aria-hidden />
            Aggiorna
          </button>
        }
      />

      {error && <Banner tone="error">{error}</Banner>}
      {catalog && readOnly && (
        <Banner tone="warn">
          Il catalogo non è ancora attivo sul database (migration 034 da
          applicare): vedi lo stato attuale ma non puoi modificarlo.
        </Banner>
      )}
      {role && role !== "admin" && (
        <Banner tone="warn">
          Il tuo ruolo può leggere il catalogo, ma solo un admin può
          modificarlo.
        </Banner>
      )}

      <div
        className="flex flex-wrap gap-2"
        role="tablist"
        aria-label="Edizione"
      >
        {COHORTS.map((c) => (
          <ChipButton
            key={c.number}
            active={c.number === edition}
            onClick={() => switchEdition(c.number)}
            count={onSaleCount[c.number]}
          >
            {c.label}
            {c.number === EDITION.number && " · corrente"}
          </ChipButton>
        ))}
      </div>

      {loading || !catalog || !settings ? (
        <LoadingState label="Caricamento…" />
      ) : (
        <>
          <Panel
            title={`Edizione ${cohort?.label ?? edition} · scadenze e caparra`}
          >
            <div className="grid gap-4 px-5 py-5 sm:px-6">
              <div className="grid gap-3 sm:grid-cols-3">
                {DEADLINES.map((d) => (
                  <div key={d.key}>
                    <label htmlFor={`deadline-${d.key}`} className={labelClass}>
                      {d.label}
                    </label>
                    <input
                      id={`deadline-${d.key}`}
                      type="date"
                      value={settings[d.key]}
                      onChange={(e) => {
                        setSettings({ ...settings, [d.key]: e.target.value });
                        setDirty(true);
                      }}
                      disabled={!canEdit}
                      className={inputClass}
                    />
                    <p className="mt-1 text-xs text-v27-muted">
                      {d.hint}. Vuota = nessuna scadenza.
                    </p>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between gap-4 rounded-xl bg-v27-canvas px-4 py-3">
                <div>
                  <p className="text-sm font-medium">Caparra da 500€</p>
                  <p className="text-xs text-v27-muted">
                    Permette di bloccare un pack di questa edizione con la
                    caparra.
                  </p>
                </div>
                <Switch
                  checked={settings.depositEnabled}
                  onChange={() => {
                    setSettings({
                      ...settings,
                      depositEnabled: !settings.depositEnabled,
                    });
                    setDirty(true);
                  }}
                  disabled={!canEdit}
                  label="Caparra attiva"
                />
              </div>
            </div>
          </Panel>

          {GROUPS.map((g) => {
            const products = MANAGED_PRODUCTS.filter(g.match);
            if (products.length === 0) return null;
            return (
              <Panel key={g.title} title={g.title}>
                <div className="divide-y divide-v27-line">
                  {products.map((p) => (
                    <OfferRow
                      key={`${edition}-${p.slug}`}
                      product={p}
                      edition={edition}
                      draft={offers[p.slug] ?? toDraft(null)}
                      onChange={(next) => {
                        setOffers((prev) => ({ ...prev, [p.slug]: next }));
                        setDirty(true);
                      }}
                      disabled={!canEdit}
                    />
                  ))}
                </div>
              </Panel>
            );
          })}

          <p className="text-xs text-v27-muted">
            Prezzo vuoto = prezzo di listino del codice. Un prezzo diverso
            viene addebitato sullo stesso prodotto Stripe: coupon e promo
            continuano a funzionare.
          </p>

          <div className="sticky bottom-[calc(76px+env(safe-area-inset-bottom))] z-20 lg:bottom-4">
            <div className="flex items-center justify-end gap-3 rounded-v27-card bg-v27-surface px-4 py-3 shadow-v27-lift">
              {dirty && (
                <span className="text-sm text-v27-muted">
                  Modifiche non salvate
                </span>
              )}
              <button
                onClick={save}
                disabled={!canEdit || saving || !dirty}
                className={buttonClass(
                  "orange",
                  "h-11 min-w-[190px] disabled:cursor-not-allowed disabled:opacity-50",
                )}
              >
                {saving ? (
                  "..."
                ) : saved ? (
                  <>
                    <Check size={16} strokeWidth={2.5} aria-hidden />
                    Salvato
                  </>
                ) : (
                  `Salva ${cohort?.label ?? edition}`
                )}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
