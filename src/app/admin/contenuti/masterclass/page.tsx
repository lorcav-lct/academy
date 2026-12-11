"use client";

import { useEffect, useState } from "react";
import { ADMIN_TOGGLEABLE_WORKSHOPS } from "@/lib/constants/workshops";
import type { MasterclassVisibilityMap } from "@/lib/settings/masterclass-visibility";
import { Check, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonClass, Mark } from "@/components/v27/ui";
import {
  AccountHeader,
  BackLink,
  Banner,
  LoadingState,
  pillClass,
  Switch,
} from "@/components/v27/panel-ui";

export default function MasterclassVisibilityPage() {
  const [visibility, setVisibility] = useState<MasterclassVisibilityMap>({});
  const [salesMode, setSalesMode] = useState(false);
  const [salesModeSaving, setSalesModeSaving] = useState(false);
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    const res = await fetch("/api/admin/masterclasses", { cache: "no-store" });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Errore caricamento visibilità");
      setLoading(false);
      return;
    }
    setVisibility(data.visibility ?? {});
    setSalesMode(data.salesMode ?? false);
    setRole(data.role ?? "");
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  function isVisible(slug: string, hiddenByDefault: boolean): boolean {
    return visibility[slug] ?? !hiddenByDefault;
  }

  function toggle(slug: string, hiddenByDefault: boolean) {
    const current = isVisible(slug, hiddenByDefault);
    setVisibility((prev) => ({ ...prev, [slug]: !current }));
  }

  async function save() {
    if (role !== "admin") return;
    setSaving(true);
    setError("");
    const res = await fetch("/api/admin/masterclasses", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visibility }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Errore salvataggio");
      setSaving(false);
      return;
    }
    setVisibility(data.visibility ?? {});
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  }

  async function toggleSalesMode() {
    if (role !== "admin" || salesModeSaving) return;
    const next = !salesMode;
    setSalesModeSaving(true);
    setError("");
    const res = await fetch("/api/admin/masterclasses", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ salesMode: next }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Errore salvataggio modalità sconti");
      setSalesModeSaving(false);
      return;
    }
    setSalesMode(data.salesMode ?? next);
    setSalesModeSaving(false);
  }

  const canEdit = role === "admin";

  return (
    <div className="grid min-w-0 gap-6 lg:gap-8">
      <BackLink href="/admin/contenuti">Contenuti</BackLink>
      <AccountHeader
        eyebrow="Visibilità"
        title={
          <>
            Attivazione <Mark>masterclass.</Mark>
          </>
        }
        lead="Attiva o nascondi le masterclass sulla piattaforma. Le masterclass disattivate non compaiono nel catalogo né nei selettori pack."
        aside={
          <button onClick={load} className={cn(pillClass("light"), "h-11")}>
            <RefreshCw size={15} strokeWidth={2.25} aria-hidden />
            Aggiorna
          </button>
        }
      />

      {error && <Banner tone="error">{error}</Banner>}

      {role && role !== "admin" && (
        <Banner tone="warn">
          Il tuo ruolo può leggere la configurazione, ma solo un admin può
          modificarla.
        </Banner>
      )}

      {loading ? (
        <LoadingState label="Caricamento…" />
      ) : (
        <>
          {/* Modalità Sconti — conversion-focused /masterclass layout */}
          <section
            className={cn(
              "flex items-center justify-between gap-4 rounded-v27-card p-5 sm:p-6",
              salesMode
                ? "bg-v27-peach ring-2 ring-v27-orange"
                : "bg-v27-surface shadow-v27-ring",
            )}
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-grotesk text-lg font-semibold">
                  Modalità Sconti
                </h2>
                <span
                  className={cn(
                    "rounded-v27-tag px-2.5 py-1 text-xs font-medium",
                    salesMode
                      ? "bg-v27-orange text-v27-ink"
                      : "bg-v27-canvas text-v27-muted",
                  )}
                >
                  {salesMode ? "Attiva" : "Disattiva"}
                </span>
              </div>
              {/* TODO(copy) — updated: the v27 page has no exit-intent popup
                  or floating bar, only the promo strip with countdown. */}
              <p className="mt-1 text-sm text-v27-muted">
                Mostra in /masterclass una fascia promo con prezzo scontato e
                countdown. Si applica al meglio con una promo automatica
                masterclass attiva (countdown e prezzi barrati).
              </p>
            </div>
            <Switch
              checked={salesMode}
              onChange={toggleSalesMode}
              disabled={!canEdit || salesModeSaving}
              label={
                salesMode
                  ? "Disattiva modalità sconti"
                  : "Attiva modalità sconti"
              }
            />
          </section>

          <section className="overflow-hidden rounded-v27-card bg-v27-surface shadow-v27-ring">
            <div className="divide-y divide-v27-line">
              {ADMIN_TOGGLEABLE_WORKSHOPS.map((w) => {
                const on = isVisible(w.slug, w.hidden ?? false);
                return (
                  <div
                    key={w.slug}
                    className="flex items-center justify-between gap-4 px-5 py-5 sm:px-6"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold">{w.title}</h3>
                        <span
                          className={cn(
                            "rounded-v27-tag px-2.5 py-1 text-xs font-medium",
                            on
                              ? "bg-emerald-50 text-emerald-800"
                              : "bg-v27-canvas text-v27-muted",
                          )}
                        >
                          {on ? "Visibile" : "Nascosta"}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-v27-muted">
                        {w.subtitle}
                      </p>
                      <p className="mt-0.5 text-xs text-v27-muted">
                        {w.trainerLabel} · {w.date}
                      </p>
                    </div>
                    <Switch
                      checked={on}
                      onChange={() =>
                        canEdit && toggle(w.slug, w.hidden ?? false)
                      }
                      disabled={!canEdit}
                      label={on ? `Nascondi ${w.title}` : `Mostra ${w.title}`}
                    />
                  </div>
                );
              })}
            </div>
            <div className="flex justify-end border-t border-v27-line px-5 py-4 sm:px-6">
              <button
                onClick={save}
                disabled={!canEdit || saving}
                className={buttonClass(
                  "orange",
                  "h-11 min-w-[170px] disabled:cursor-not-allowed disabled:opacity-50",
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
                  "Salva visibilità"
                )}
              </button>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
