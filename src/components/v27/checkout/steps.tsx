import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

/** Checkout steps strip: 1 Riepilogo · 2 Pagamento · 3 Conferma. */
export function CheckoutSteps({ active }: { active: 1 | 3 }) {
  const steps = ["Riepilogo", "Pagamento", "Conferma"];
  return (
    <ol className="flex items-center gap-2 text-xs font-medium sm:text-sm">
      {steps.map((s, i) => {
        const n = i + 1;
        const on = n === active;
        const done = n < active;
        return (
          <li key={s} className="flex items-center gap-2">
            {i > 0 && (
              <span aria-hidden className="h-px w-4 bg-v27-line sm:w-6" />
            )}
            <span
              aria-current={on ? "step" : undefined}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1",
                on && "bg-v27-ink text-white",
                done && "text-v27-orange-ink",
                !on && !done && "text-v27-muted",
              )}
            >
              {done ? (
                <Check size={13} strokeWidth={2.75} aria-hidden />
              ) : (
                `${n}.`
              )}{" "}
              {s}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
