/** Product thumbnails and payment-brand chips (brand logos: the one
 *  exception to the lucide-only icon rule). Moved verbatim. */
/* ──────────────────────────────────────────────────────────────
   Product icons (per pack tier + default for everything else)
─────────────────────────────────────────────────────────────── */
export function getProductIcon(slug: string): string {
  switch (slug) {
    case "start":
      return "/prodotto-academy-start.jpg";
    case "pro":
      return "/prodotto-academy-pro.jpg";
    case "elite":
      return "/prodotto-academy-elite.jpg";
    default:
      return "/prodotto-academy.jpg";
  }
}

/* ──────────────────────────────────────────────────────────────
   Payment brand logos (compact inline SVG)
─────────────────────────────────────────────────────────────── */
type PaymentBrand = "visa" | "mastercard" | "amex" | "applepay" | "googlepay";

export function PaymentLogo({ brand }: { brand: PaymentBrand }) {
  const baseChip =
    "flex h-[26px] w-[42px] shrink-0 items-center justify-center";
  const lightChip = {
    background: "#ffffff",
    border: "1px solid rgba(0,0,0,0.08)",
    borderRadius: "3px",
  };

  if (brand === "visa") {
    return (
      <span className={baseChip} style={lightChip} role="img" aria-label="Visa">
        <svg viewBox="0 0 38 12" width="34" height="11" aria-hidden="true">
          <text
            x="19"
            y="10"
            textAnchor="middle"
            fontFamily="Arial, Helvetica, sans-serif"
            fontWeight={900}
            fontSize={11}
            fontStyle="italic"
            letterSpacing="0.02em"
            fill="#1A1F71"
          >
            VISA
          </text>
        </svg>
      </span>
    );
  }

  if (brand === "mastercard") {
    return (
      <span
        className={baseChip}
        style={lightChip}
        role="img"
        aria-label="Mastercard"
      >
        <svg viewBox="0 0 32 20" width="26" height="16" aria-hidden="true">
          <circle cx="12" cy="10" r="7.2" fill="#EB001B" />
          <circle cx="20" cy="10" r="7.2" fill="#F79E1B" />
          <path
            d="M16 4.6c1.6 1.3 2.6 3.2 2.6 5.4S17.6 14.1 16 15.4c-1.6-1.3-2.6-3.2-2.6-5.4S14.4 5.9 16 4.6z"
            fill="#FF5F00"
          />
        </svg>
      </span>
    );
  }

  if (brand === "amex") {
    return (
      <span
        className={baseChip}
        style={{
          background: "#1F72CD",
          border: "1px solid rgba(0,0,0,0.08)",
          borderRadius: "3px",
        }}
        role="img"
        aria-label="American Express"
      >
        <svg viewBox="0 0 38 12" width="34" height="10" aria-hidden="true">
          <text
            x="19"
            y="10"
            textAnchor="middle"
            fontFamily="Arial, Helvetica, sans-serif"
            fontWeight={900}
            fontSize={9.5}
            letterSpacing="0.05em"
            fill="#ffffff"
          >
            AMEX
          </text>
        </svg>
      </span>
    );
  }

  if (brand === "applepay") {
    return (
      <span
        className={baseChip}
        style={lightChip}
        role="img"
        aria-label="Apple Pay"
      >
        <svg viewBox="0 0 36 14" width="32" height="12" aria-hidden="true">
          {/* Apple silhouette */}
          <path
            fill="#000"
            transform="translate(2 1)"
            d="M8.4 1.43c0 .58-.21 1.13-.62 1.55-.45.5-1.16.88-1.74.84-.07-.55.2-1.13.59-1.5.43-.46 1.18-.81 1.77-.89zM10.6 9.5c-.36.55-.74 1.05-1.34 1.06-.59.01-.78-.34-1.45-.34-.67 0-.88.34-1.44.36-.58.02-1.02-.6-1.39-1.14-.74-1.07-1.31-3.04-.55-4.37.39-.66 1.07-1.07 1.81-1.08.56-.01 1.1.39 1.45.39.35 0 1.01-.48 1.7-.41.29.01 1.11.12 1.64.88-.04.03-.99.58-.98 1.72.01 1.36 1.18 1.81 1.2 1.82-.02.04-.18.65-.65 1.11z"
          />
          {/* "Pay" wordmark */}
          <text
            x="14"
            y="10"
            fontFamily="Arial, Helvetica, sans-serif"
            fontWeight={700}
            fontSize={7.5}
            fill="#000"
            letterSpacing="0.02em"
          >
            Pay
          </text>
        </svg>
      </span>
    );
  }

  // googlepay
  return (
    <span
      className={baseChip}
      style={lightChip}
      role="img"
      aria-label="Google Pay"
    >
      <svg viewBox="0 0 36 14" width="32" height="12" aria-hidden="true">
        {/* Multicolor G + "Pay" */}
        <text
          x="2"
          y="10"
          fontFamily="Arial, Helvetica, sans-serif"
          fontWeight={700}
          fontSize={9}
          letterSpacing="-0.01em"
        >
          <tspan fill="#4285F4">G</tspan>
        </text>
        <text
          x="11"
          y="10"
          fontFamily="Arial, Helvetica, sans-serif"
          fontWeight={700}
          fontSize={7.8}
          fill="#3C4043"
          letterSpacing="0.01em"
        >
          Pay
        </text>
      </svg>
    </span>
  );
}
