"use client";

import { useEffect, useState } from "react";
import {
  formatDeadline,
  isPastDeadline,
  type Deadlines,
} from "@/lib/settings/deadlines";
import { Check, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonClass, Mark } from "@/components/v27/ui";
import {
  AccountHeader,
  BackLink,
  Banner,
  inputClass,
  labelClass,
  LoadingState,
  pillClass,
} from "@/components/v27/panel-ui";

type Field = {
  key: keyof Deadlines;
  label: string;
  desc: string;
};

const FIELDS: Field[] = [
  {
    key: "depositPurchase",
    label: "Acquisto con caparra",
    desc: "Ultimo giorno in cui un pack è acquistabile versando solo la caparra. Dopo, resta solo il pagamento intero.",
  },
  {
    key: "depositBalance",
    label: "Saldo caparra",
    desc: "Ultimo giorno entro cui chi ha versato la caparra può saldare il pacchetto.",
  },
  {
    key: "packPurchase",
    label: "Acquisto pack",
    desc: "Ultimo giorno in cui un pack è acquistabile (anche intero). Le masterclass non hanno scadenza.",
  },
];

export default function DeadlinesPage() {
  const [draft, setDraft] = useState<Deadlines | null>(null);
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    const res = await fetch("/api/admin/deadlines", { cache: "no-store" });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Errore caricamento scadenze");
      setLoading(false);
      return;
    }
    setDraft(data.deadlines as Deadlines);
    setRole(data.role ?? "");
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function save() {
    if (!draft || role !== "admin") return;
    setSaving(true);
    setError("");
    const res = await fetch("/api/admin/deadlines", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Errore salvataggio");
      setSaving(false);
      return;
    }
    setDraft(data.deadlines as Deadlines);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  }

  const canEdit = role === "admin";

  return (
    <div className="grid min-w-0 gap-6 lg:gap-8">
      <BackLink href="/admin/contenuti">Contenuti</BackLink>
      <AccountHeader
        eyebrow="Disponibilità"
        title={
          <>
            Scadenze <Mark>pack & caparra.</Mark>
          </>
        }
        lead="Definisci fino a quando si può acquistare un pack, comprarlo con caparra e saldare. Le modalità di pagamento si adattano in automatico a queste date."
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
          Il tuo ruolo può leggere le scadenze, ma solo un admin può
          modificarle.
        </Banner>
      )}

      {loading || !draft ? (
        <LoadingState label="Caricamento scadenze…" />
      ) : (
        <section className="overflow-hidden rounded-v27-card bg-v27-surface shadow-v27-ring">
          <div className="divide-y divide-v27-line">
            {FIELDS.map((f) => {
              const value = draft[f.key];
              const past = isPastDeadline(value);
              return (
                <div
                  key={f.key}
                  className="grid gap-4 px-5 py-5 sm:px-6 lg:grid-cols-[1fr_240px] lg:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-grotesk text-lg font-semibold">
                        {f.label}
                      </h2>
                      <span
                        className={cn(
                          "rounded-v27-tag px-2.5 py-1 text-xs font-medium",
                          past
                            ? "bg-red-50 text-red-800"
                            : "bg-emerald-50 text-emerald-800",
                        )}
                      >
                        {past ? "Scaduta" : "Attiva"}
                      </span>
                    </div>
                    <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-v27-muted">
                      {f.desc}
                    </p>
                    <p className="mt-1 text-sm font-semibold">
                      {formatDeadline(value)}
                    </p>
                  </div>
                  <label className="block">
                    <span className={labelClass}>Data limite</span>
                    <input
                      type="date"
                      value={value}
                      onChange={(e) =>
                        setDraft((d) =>
                          d ? { ...d, [f.key]: e.target.value } : d,
                        )
                      }
                      disabled={!canEdit}
                      className={cn(inputClass, "font-mono text-sm")}
                    />
                  </label>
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
                "Salva scadenze"
              )}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
