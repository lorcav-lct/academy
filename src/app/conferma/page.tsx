import { Suspense } from "react";
import { ConfermaContent } from "./conferma-content";

export default function ConfermaPage() {
  return (
    <Suspense
      fallback={
        <div
          data-design="v27"
          className="flex min-h-[60vh] items-center justify-center text-sm text-v27-muted"
        >
          Caricamento…
        </div>
      }
    >
      <ConfermaContent />
    </Suspense>
  );
}
