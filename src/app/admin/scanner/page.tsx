"use client";

import { useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { LoaderCircle, RefreshCw, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonClass, ICON, Mark } from "@/components/v27/ui";
import { AccountHeader, inputClass } from "@/components/v27/panel-ui";
import {
  EventFilter,
  filterLabel,
  filterPayload,
  type ScannerFilter,
} from "./_components/event-filter";
import { ScanResultCard, type ScanResult } from "./_components/scan-result";

const QRScanner = dynamic(() => import("@/components/admin/qr-scanner"), {
  ssr: false,
  loading: () => (
    <div className="flex h-72 items-center justify-center rounded-v27-card bg-v27-surface shadow-v27-ring">
      <p className="text-sm text-v27-muted">Caricamento scanner…</p>
    </div>
  ),
});

export default function ScannerPage() {
  const [result, setResult] = useState<ScanResult | null>(null);
  const [scanning, setScanning] = useState(true);
  const [manualInput, setManualInput] = useState("");
  const [validating, setValidating] = useState(false);
  const [filter, setFilter] = useState<ScannerFilter>({ mode: "all" });
  const [lastCode, setLastCode] = useState("");

  const handleScan = useCallback(
    async (data: string, allowMismatch = false) => {
      setScanning(false);
      setValidating(true);
      setLastCode(data);
      try {
        const response = await fetch("/api/qr/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            qrData: data,
            ...filterPayload(filter),
            allowMismatch,
          }),
        });
        const result = await response.json();
        setResult(result);
      } catch {
        setResult({ valid: false, error: "Errore di connessione" });
      }
      setValidating(false);
    },
    [filter],
  );

  function resetScanner() {
    setResult(null);
    setScanning(true);
  }

  const activeFilter = filterLabel(filter);

  async function handleManualValidation() {
    if (!manualInput.trim()) return;
    await handleScan(manualInput.trim());
    setManualInput("");
  }

  return (
    <div className="mx-auto grid max-w-xl gap-6">
      <AccountHeader
        eyebrow="Check-in"
        title={
          <>
            Scanner <Mark>QR.</Mark>
          </>
        }
        lead="Scansiona il QR del partecipante o inserisci manualmente il codice ticket."
      />

      <EventFilter
        value={filter}
        onChange={(next) => {
          setFilter(next);
          resetScanner();
        }}
      />

      {/* Scanner — mounted only while scanning: the camera stops on unmount */}
      {scanning && !result && !validating && (
        <div className="grid gap-2">
          <QRScanner onScan={handleScan} />
          {activeFilter && (
            <p className="text-center text-sm font-medium text-v27-orange-ink">
              Filtro attivo · {activeFilter}
            </p>
          )}
        </div>
      )}

      {validating && (
        <div
          role="status"
          className="flex h-72 flex-col items-center justify-center gap-3 rounded-v27-card bg-v27-surface shadow-v27-ring"
        >
          <LoaderCircle
            size={40}
            strokeWidth={2}
            className="text-v27-orange-ink motion-safe:animate-spin"
            aria-hidden
          />
          <p className="text-lg font-semibold">Verifica in corso…</p>
        </div>
      )}

      {result && (
        <ScanResultCard
          result={result}
          filterLabel={activeFilter}
          onForce={() => handleScan(lastCode, true)}
        />
      )}

      {result && (
        <button
          onClick={resetScanner}
          className={buttonClass("orange", "h-14 w-full text-base")}
        >
          <RefreshCw {...ICON} aria-hidden />
          Scansiona un altro
        </button>
      )}

      <section className="rounded-v27-card bg-v27-surface p-5 shadow-v27-ring sm:p-6">
        <h2 className="font-grotesk text-lg font-semibold">Verifica manuale</h2>
        <p className="mt-1 text-sm text-v27-muted">
          Inserisci il{" "}
          <strong className="font-semibold text-v27-ink">codice ticket</strong>{" "}
          visibile in fondo alla card del partecipante (es:{" "}
          <code className="font-mono text-v27-orange-ink">a1b2c3d4-...</code>)
        </p>
        <div className="mt-4 flex gap-2">
          <div className="relative flex-1">
            <Search
              size={16}
              strokeWidth={2.25}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-v27-muted"
              aria-hidden
            />
            <label htmlFor="manual-code" className="sr-only">
              Codice ticket
            </label>
            <input
              id="manual-code"
              type="text"
              value={manualInput}
              onChange={(e) => setManualInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleManualValidation();
              }}
              placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
              className={cn(inputClass, "pl-10 font-mono text-sm")}
            />
          </div>
          <button
            onClick={handleManualValidation}
            disabled={!manualInput.trim() || validating}
            className={buttonClass("ink", "h-11 disabled:opacity-50")}
          >
            Verifica
          </button>
        </div>
      </section>
    </div>
  );
}
