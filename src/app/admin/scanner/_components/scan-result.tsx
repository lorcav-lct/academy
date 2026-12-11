"use client";

import { Check, TriangleAlert, X } from "lucide-react";

export interface ScanResult {
  valid: boolean;
  error?: string;
  /** true = il ticket esiste ma appartiene a un altro evento del filtro attivo */
  mismatch?: boolean;
  ticket?: {
    id: string;
    userName: string;
    courseName: string;
    eventDate: string;
    orderId: string;
    usedEntries?: number;
    maxEntries?: number | null;
    remainingEntries?: number | null;
  };
}

interface ScanResultCardProps {
  result: ScanResult;
  /** Filtro attivo al momento della scansione, per il messaggio di mismatch. */
  filterLabel: string | null;
  onForce: () => void;
}

export function ScanResultCard({
  result,
  filterLabel,
  onForce,
}: ScanResultCardProps) {
  const tone = result.valid
    ? "border-emerald-500 bg-emerald-50"
    : result.mismatch
      ? "border-amber-500 bg-amber-50"
      : "border-red-500 bg-red-50";

  return (
    <div
      role="status"
      aria-live="assertive"
      className={`relative overflow-hidden rounded-v27-card border-4 p-8 text-center ${tone}`}
    >
      {result.valid ? (
        <>
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-600 text-white">
            <Check size={44} strokeWidth={3} aria-hidden />
          </div>
          <h2 className="mb-1 font-grotesk text-4xl font-semibold text-emerald-800">Valido</h2>
          <p className="mb-5 text-sm font-medium text-emerald-800">
            Check-in autorizzato
          </p>
          <div className="mx-auto grid max-w-xs gap-2 rounded-xl bg-white p-4 text-left">
            <Field label="Nome" value={result.ticket?.userName || "—"} />
            <Field label="Corso" value={result.ticket?.courseName || "—"} />
            {typeof result.ticket?.usedEntries === "number" && (
              <Field
                label="Ingressi"
                value={formatEntries(
                  result.ticket.usedEntries,
                  result.ticket.maxEntries,
                )}
              />
            )}
            {typeof result.ticket?.remainingEntries === "number" && (
              <Field
                label="Residui"
                value={result.ticket.remainingEntries.toString()}
              />
            )}
            {result.ticket?.eventDate && (
              <Field label="Data" value={result.ticket.eventDate} />
            )}
          </div>
        </>
      ) : result.mismatch ? (
        <>
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-amber-500 text-white">
            <TriangleAlert size={40} strokeWidth={2.5} aria-hidden />
          </div>
          <h2 className="mb-1 font-grotesk text-4xl font-semibold text-amber-800">
            Evento diverso
          </h2>
          <p className="mb-5 text-sm font-medium text-amber-800">
            Nessun ingresso registrato
          </p>
          <p className="text-sm text-amber-800">
            {result.error || "Il ticket non corrisponde al filtro attivo"}
          </p>
          <div className="mx-auto mt-5 grid max-w-xs gap-2 rounded-xl bg-white p-4 text-left">
            <Field label="Nome" value={result.ticket?.userName || "—"} />
            <Field
              label="Ticket per"
              value={result.ticket?.courseName || "—"}
            />
            {filterLabel && <Field label="Filtro" value={filterLabel} />}
          </div>
          <button
            onClick={onForce}
            className="mt-5 h-12 w-full rounded-full bg-amber-600 text-sm font-semibold text-white transition hover:brightness-110"
          >
            Valida comunque
          </button>
        </>
      ) : (
        <>
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-red-600 text-white">
            <X size={44} strokeWidth={3} aria-hidden />
          </div>
          <h2 className="mb-1 font-grotesk text-4xl font-semibold text-red-800">Non valido</h2>
          <p className="mb-5 text-sm font-medium text-red-800">
            Accesso negato
          </p>
          <p className="text-sm text-red-700">
            {result.error || "Codice non riconosciuto"}
          </p>
          {typeof result.ticket?.usedEntries === "number" && (
            <div className="mx-auto mt-5 grid max-w-xs gap-2 rounded-xl bg-white p-4 text-left">
              <Field label="Nome" value={result.ticket.userName || "—"} />
              <Field label="Corso" value={result.ticket.courseName || "—"} />
              <Field
                label="Ingressi"
                value={formatEntries(
                  result.ticket.usedEntries,
                  result.ticket.maxEntries,
                )}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}

function formatEntries(used: number, max: number | null | undefined): string {
  return max == null ? `${used} / illimitati` : `${used} / ${max}`;
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <span className="text-xs text-v27-muted">
        {label}
      </span>
      <span className="truncate text-right text-sm font-semibold text-v27-ink">
        {value}
      </span>
    </div>
  );
}
