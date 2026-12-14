"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { Mark } from "@/components/v27/ui";
import {
  AccountHeader,
  BackLink,
  Banner,
  LoadingState,
  pillClass,
  Switch,
} from "@/components/v27/panel-ui";

export default function MasterclassSalesModePage() {
  const [salesMode, setSalesMode] = useState(false);
  const [salesModeSaving, setSalesModeSaving] = useState(false);
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    const res = await fetch("/api/admin/masterclasses", { cache: "no-store" });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Errore caricamento impostazioni");
      setLoading(false);
      return;
    }
    setSalesMode(data.salesMode ?? false);
    setRole(data.role ?? "");
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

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
        eyebrow="Masterclass"
        title={
          <>
            Modalità <Mark>sconti.</Mark>
          </>
        }
        lead={
          <>
            Cosa è in vendita, prezzi e date delle masterclass si gestiscono
            per edizione nel{" "}
            <Link
              href="/admin/contenuti/catalogo"
              className="font-medium text-v27-ink underline underline-offset-2"
            >
              catalogo per annualità
            </Link>
            .
          </>
        }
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

        </>
      )}
    </div>
  );
}
