"use client";

import { useEffect, useMemo, useState } from "react";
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
  Switch,
} from "@/components/v27/panel-ui";

type AccessRule = {
  product_slug: string;
  product_type: "bundle" | "workshop";
  label: string;
  max_entries: number | null;
  active: boolean;
  updated_at: string;
};

type DraftState = Record<
  string,
  {
    maxEntries: string;
    active: boolean;
  }
>;

const TYPE_LABEL: Record<AccessRule["product_type"], string> = {
  bundle: "Pack",
  workshop: "Masterclass",
};

function formatLimit(value: number | null): string {
  if (value == null) return "Illimitato";
  return value === 1 ? "1 ingresso" : `${value} ingressi`;
}

export default function AccessRulesPage() {
  const [rules, setRules] = useState<AccessRule[]>([]);
  const [drafts, setDrafts] = useState<DraftState>({});
  const [role, setRole] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [savedSlug, setSavedSlug] = useState<string | null>(null);
  const [batchSaving, setBatchSaving] = useState<
    AccessRule["product_type"] | null
  >(null);

  async function load() {
    setLoading(true);
    setError("");
    const res = await fetch("/api/admin/access-rules", { cache: "no-store" });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Errore caricamento regole");
      setLoading(false);
      return;
    }

    const list = (data.rules ?? []) as AccessRule[];
    setRules(list);
    setRole(data.role ?? "");
    setDrafts(
      Object.fromEntries(
        list.map((rule) => [
          rule.product_slug,
          {
            maxEntries:
              rule.max_entries == null ? "" : rule.max_entries.toString(),
            active: rule.active,
          },
        ]),
      ),
    );
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  const grouped = useMemo(
    () => ({
      bundle: rules.filter((rule) => rule.product_type === "bundle"),
      workshop: rules.filter((rule) => rule.product_type === "workshop"),
    }),
    [rules],
  );

  const totals = useMemo(() => {
    const active = rules.filter((rule) => rule.active).length;
    const limited = rules.filter((rule) => rule.max_entries != null).length;
    return { active, limited, total: rules.length };
  }, [rules]);

  function updateDraft(slug: string, patch: Partial<DraftState[string]>) {
    setDrafts((current) => ({
      ...current,
      [slug]: { ...current[slug], ...patch },
    }));
  }

  async function save(rule: AccessRule) {
    if (role !== "admin") return;
    const draft = drafts[rule.product_slug];
    if (!draft) return;

    const trimmed = draft.maxEntries.trim();
    const maxEntries = trimmed === "" ? null : Number(trimmed);
    if (
      maxEntries !== null &&
      (!Number.isFinite(maxEntries) || maxEntries <= 0)
    ) {
      setError("Ingressi deve essere un numero positivo oppure vuoto.");
      return;
    }

    setSaving(rule.product_slug);
    setError("");
    const res = await fetch("/api/admin/access-rules", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        product_slug: rule.product_slug,
        max_entries: maxEntries,
        active: draft.active,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Errore salvataggio");
      setSaving(null);
      return;
    }

    const saved = data.rule as AccessRule;
    setRules((current) =>
      current.map((item) =>
        item.product_slug === saved.product_slug ? saved : item,
      ),
    );
    setSavedSlug(saved.product_slug);
    setSaving(null);
    setTimeout(() => {
      setSavedSlug((current) =>
        current === saved.product_slug ? null : current,
      );
    }, 1600);
  }

  function setGroupActive(type: AccessRule["product_type"], active: boolean) {
    setDrafts((current) => {
      const next = { ...current };
      rules
        .filter((rule) => rule.product_type === type)
        .forEach((rule) => {
          next[rule.product_slug] = {
            maxEntries:
              next[rule.product_slug]?.maxEntries ??
              (rule.max_entries == null ? "" : rule.max_entries.toString()),
            active,
          };
        });
      return next;
    });
  }

  async function saveGroup(type: AccessRule["product_type"]) {
    if (role !== "admin") return;
    const groupRules = rules.filter((rule) => rule.product_type === type);
    const updates = [];

    for (const rule of groupRules) {
      const draft = drafts[rule.product_slug];
      if (!draft) continue;

      const trimmed = draft.maxEntries.trim();
      const maxEntries = trimmed === "" ? null : Number(trimmed);
      if (
        maxEntries !== null &&
        (!Number.isFinite(maxEntries) || maxEntries <= 0)
      ) {
        setError("Ingressi deve essere un numero positivo oppure vuoto.");
        return;
      }

      updates.push({
        product_slug: rule.product_slug,
        max_entries: maxEntries,
        active: draft.active,
      });
    }

    setBatchSaving(type);
    setError("");
    const res = await fetch("/api/admin/access-rules", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ updates }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Errore salvataggio gruppo");
      setBatchSaving(null);
      return;
    }

    const savedRules = (data.rules ?? []) as AccessRule[];
    const bySlug = new Map(savedRules.map((rule) => [rule.product_slug, rule]));
    setRules((current) =>
      current.map((rule) => bySlug.get(rule.product_slug) ?? rule),
    );
    setSavedSlug(type);
    setBatchSaving(null);
    setTimeout(() => {
      setSavedSlug((current) => (current === type ? null : current));
    }, 1600);
  }

  return (
    <div className="grid min-w-0 gap-6 lg:gap-8">
      <BackLink href="/admin/contenuti">Contenuti</BackLink>
      <AccountHeader
        eyebrow="Check-in"
        title={
          <>
            Accessi <Mark>QR.</Mark>
          </>
        }
        lead="Definisci quante scansioni valide ha ogni QR prima di risultare terminato. Lascia il campo vuoto per accessi illimitati."
        aside={
          <button onClick={load} className={cn(pillClass("light"), "h-11")}>
            <RefreshCw size={15} strokeWidth={2.25} aria-hidden />
            Aggiorna
          </button>
        }
      />

      <section className="grid gap-3 md:grid-cols-3">
        <MetricCard label="Prodotti configurati" value={totals.total} />
        <MetricCard label="Regole attive" value={totals.active} accent />
        <MetricCard label="Con limite" value={totals.limited} />
      </section>

      {error && <Banner tone="error">{error}</Banner>}

      {role && role !== "admin" && (
        <Banner tone="warn">
          Il tuo ruolo puo leggere le regole, ma solo un admin puo modificarle.
        </Banner>
      )}

      {loading ? (
        <LoadingState label="Caricamento regole accesso…" />
      ) : (
        <div className="grid gap-6">
          <RuleGroup
            title="Pack annuali"
            description="QR stabile per tutto il percorso: ogni scan consuma un ingresso."
            type="bundle"
            rules={grouped.bundle}
            drafts={drafts}
            role={role}
            saving={saving}
            batchSaving={batchSaving}
            savedSlug={savedSlug}
            onDraft={updateDraft}
            onSave={save}
            onGroupActive={setGroupActive}
            onGroupSave={saveGroup}
          />
          <RuleGroup
            title="Masterclass"
            description="Di default 1 ingresso. Aumenta il valore se la masterclass dura piu giornate."
            type="workshop"
            rules={grouped.workshop}
            drafts={drafts}
            role={role}
            saving={saving}
            batchSaving={batchSaving}
            savedSlug={savedSlug}
            onDraft={updateDraft}
            onSave={save}
            onGroupActive={setGroupActive}
            onGroupSave={saveGroup}
          />
        </div>
      )}
    </div>
  );
}

function MetricCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-v27-tile p-5",
        accent ? "bg-v27-ink text-white" : "bg-v27-surface shadow-v27-ring",
      )}
    >
      <p
        className={cn(
          "text-[13px]",
          accent ? "text-white/60" : "text-v27-muted",
        )}
      >
        {label}
      </p>
      <p className="mt-2 font-grotesk text-[34px] font-semibold leading-none tracking-[-0.03em] tabular-nums">
        {value}
      </p>
    </div>
  );
}

function RuleGroup({
  title,
  description,
  type,
  rules,
  drafts,
  role,
  saving,
  batchSaving,
  savedSlug,
  onDraft,
  onSave,
  onGroupActive,
  onGroupSave,
}: {
  title: string;
  description: string;
  type: AccessRule["product_type"];
  rules: AccessRule[];
  drafts: DraftState;
  role: string;
  saving: string | null;
  batchSaving: AccessRule["product_type"] | null;
  savedSlug: string | null;
  onDraft: (slug: string, patch: Partial<DraftState[string]>) => void;
  onSave: (rule: AccessRule) => void;
  onGroupActive: (type: AccessRule["product_type"], active: boolean) => void;
  onGroupSave: (type: AccessRule["product_type"]) => void;
}) {
  const canEdit = role === "admin";
  const isWorkshopGroup = type === "workshop";
  const activeDrafts = rules.filter(
    (rule) => drafts[rule.product_slug]?.active ?? rule.active,
  ).length;
  const allActive = rules.length > 0 && activeDrafts === rules.length;
  const noneActive = activeDrafts === 0;
  const groupDirty = rules.some((rule) => {
    const draft = drafts[rule.product_slug] ?? {
      maxEntries: rule.max_entries == null ? "" : rule.max_entries.toString(),
      active: rule.active,
    };
    return (
      draft.active !== rule.active ||
      draft.maxEntries !==
        (rule.max_entries == null ? "" : rule.max_entries.toString())
    );
  });

  return (
    <section className="overflow-hidden rounded-v27-card bg-v27-surface shadow-v27-ring">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-v27-line px-5 py-4 sm:px-6">
        <div>
          <h2 className="font-grotesk text-lg font-semibold">{title}</h2>
          <p className="mt-0.5 text-sm text-v27-muted">{description}</p>
        </div>
        {isWorkshopGroup ? (
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2.5 rounded-full bg-v27-canvas py-1.5 pl-4 pr-1.5">
              <span className="text-xs font-medium text-v27-muted">
                Tutte · {allActive ? "On" : noneActive ? "Off" : "Mix"}
              </span>
              <Switch
                checked={allActive}
                onChange={() => onGroupActive(type, !allActive)}
                disabled={!canEdit}
                label="Attiva o disattiva tutte le masterclass"
              />
            </div>
            <button
              onClick={() => onGroupSave(type)}
              disabled={!canEdit || !groupDirty || batchSaving === type}
              className={buttonClass(
                "orange",
                "h-11 min-w-[170px] disabled:cursor-not-allowed disabled:opacity-50",
              )}
            >
              {batchSaving === type ? (
                "..."
              ) : savedSlug === type ? (
                <>
                  <Check size={16} strokeWidth={2.5} aria-hidden />
                  Salvate
                </>
              ) : (
                "Salva masterclass"
              )}
            </button>
          </div>
        ) : (
          <span className="rounded-v27-tag bg-v27-peach px-2.5 py-1 text-xs font-medium">
            {rules.length} regole
          </span>
        )}
      </div>

      <div className="divide-y divide-v27-line">
        {rules.map((rule) => {
          const draft = drafts[rule.product_slug] ?? {
            maxEntries: "",
            active: rule.active,
          };
          const dirty =
            draft.active !== rule.active ||
            draft.maxEntries !==
              (rule.max_entries == null ? "" : rule.max_entries.toString());
          const canEdit = role === "admin";

          return (
            <div
              key={rule.product_slug}
              className="grid gap-4 px-5 py-4 sm:px-6 lg:grid-cols-[1fr_180px_140px_150px] lg:items-center"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      "rounded-v27-tag px-2.5 py-1 text-xs font-medium",
                      rule.active
                        ? "bg-emerald-50 text-emerald-800"
                        : "bg-v27-canvas text-v27-muted",
                    )}
                  >
                    {rule.active ? "Attivo" : "Disattivato"}
                  </span>
                  <span className="text-xs text-v27-muted">
                    {TYPE_LABEL[rule.product_type]}
                  </span>
                </div>
                <h3 className="mt-2 truncate font-semibold">{rule.label}</h3>
                <p className="mt-0.5 font-mono text-xs text-v27-muted">
                  {rule.product_slug}
                </p>
              </div>

              <label className="block">
                <span className={labelClass}>Ingressi</span>
                <input
                  type="number"
                  min={1}
                  value={draft.maxEntries}
                  onChange={(e) =>
                    onDraft(rule.product_slug, { maxEntries: e.target.value })
                  }
                  disabled={!canEdit}
                  placeholder="Illimitato"
                  className={cn(inputClass, "font-mono text-sm")}
                />
              </label>

              <div className="flex items-center justify-between gap-3 lg:justify-start">
                <span className="text-sm font-medium">Stato</span>
                <Switch
                  checked={draft.active}
                  onChange={() =>
                    onDraft(rule.product_slug, { active: !draft.active })
                  }
                  disabled={!canEdit}
                  label={`${draft.active ? "Disattiva" : "Attiva"} ${rule.label}`}
                />
              </div>

              <div className="flex items-center justify-between gap-3 lg:justify-end">
                <span className="text-xs text-v27-muted">
                  {formatLimit(rule.max_entries)}
                </span>
                <button
                  onClick={() => onSave(rule)}
                  disabled={!canEdit || !dirty || saving === rule.product_slug}
                  className={cn(
                    pillClass("ink"),
                    "min-w-[96px] justify-center",
                  )}
                >
                  {saving === rule.product_slug ? (
                    "..."
                  ) : savedSlug === rule.product_slug ? (
                    <>
                      <Check size={14} strokeWidth={2.5} aria-hidden />
                      Salvato
                    </>
                  ) : (
                    "Salva"
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
