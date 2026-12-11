import { Suspense } from "react";
import { CheckoutContent } from "./checkout-content";

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div data-design="v27" className="flex min-h-[60vh] items-center justify-center text-sm text-v27-muted">Caricamento…</div>}>
      <CheckoutContent />
    </Suspense>
  );
}
