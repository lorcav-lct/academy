"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const pad = (n: number) => String(n).padStart(2, "0");

/** Flat tile countdown to a promo end; renders nothing until mounted. */
export function Countdown({
  endsAt,
  tone = "light",
}: {
  endsAt: string;
  tone?: "light" | "dark";
}) {
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    const target = new Date(endsAt).getTime();
    if (Number.isNaN(target)) return;
    const tick = () => setLeft(Math.max(0, target - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [endsAt]);

  if (left === null || left <= 0) return null;
  const s = Math.floor(left / 1000);
  const parts = [
    { v: Math.floor(s / 86400), u: "giorni" },
    { v: Math.floor((s % 86400) / 3600), u: "ore" },
    { v: Math.floor((s % 3600) / 60), u: "min" },
    { v: s % 60, u: "sec" },
  ];

  return (
    <div
      role="timer"
      aria-label="Tempo rimanente all'offerta"
      className="flex gap-2"
    >
      {parts.map((p) => (
        <span
          key={p.u}
          className={cn(
            "flex min-w-[58px] flex-col items-center rounded-xl px-2 py-2",
            tone === "dark"
              ? "bg-white/10 text-white"
              : "bg-v27-surface shadow-v27-ring",
          )}
        >
          <span className="font-grotesk text-2xl font-semibold leading-none tabular-nums">
            {pad(p.v)}
          </span>
          <span
            className={cn(
              "mt-1 text-[11px]",
              tone === "dark" ? "text-white/60" : "text-v27-muted",
            )}
          >
            {p.u}
          </span>
        </span>
      ))}
    </div>
  );
}
