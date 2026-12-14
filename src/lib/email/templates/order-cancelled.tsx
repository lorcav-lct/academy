import type { CSSProperties } from "react";
import { Row, Column, Text } from "@react-email/components";
import {
  EmailShell,
  Card,
  MicroLabel,
  TagChip,
  FieldLabel,
  PrimaryCTA,
  SecondaryCTA,
  Heading,
  BodyText,
  Divider,
  COLORS,
  FONT,
  DISPLAY_FONT,
} from "./_shared";

interface OrderCancelledEmailProps {
  userName: string;
  packName: string;
  orderId: string;
  appUrl: string;
  /** True for a forfeited caparra: no refund copy. */
  isDeposit?: boolean;
}

export function OrderCancelledEmail({
  userName,
  packName,
  orderId,
  appUrl,
  isDeposit = false,
}: OrderCancelledEmailProps) {
  const shortId = orderId.slice(0, 8).toUpperCase();
  const firstName = userName?.trim().split(/\s+/)[0] || "";

  return (
    <EmailShell
      appUrl={appUrl}
      preview={`Ordine #${shortId} annullato — ${packName}`}
    >
      {/* Hero */}
      <MicroLabel tone="danger">Ordine annullato · #{shortId}</MicroLabel>
      <Heading size="lg">{firstName ? `Ciao ${firstName},` : "Ciao,"}</Heading>
      <Heading size="md" muted>
        il tuo ordine è stato annullato.
      </Heading>
      <BodyText muted style={{ marginTop: "12px" }}>
        {isDeposit
          ? "Abbiamo annullato la caparra come richiesto. Trattandosi di una caparra, l'importo versato non è rimborsabile e lo sconto collegato non è più valido."
          : "Abbiamo annullato l'ordine come richiesto. Se l'avevi pagato, l'eventuale rimborso viene gestito direttamente da Stripe sul metodo originale entro 5–10 giorni lavorativi."}
      </BodyText>

      <div style={{ height: "8px" }} />

      {/* Order summary */}
      <Card>
        <Row style={{ marginBottom: "12px" }}>
          <Column style={{ verticalAlign: "middle" }}>
            <FieldLabel>Ordine annullato</FieldLabel>
          </Column>
          <Column align="right" style={{ verticalAlign: "middle" }}>
            <TagChip tone="danger" dot>
              Annullato
            </TagChip>
          </Column>
        </Row>

        <Text style={productStyle}>{packName}</Text>

        <Divider />

        <Row style={{ marginBottom: "8px" }}>
          <Column style={{ verticalAlign: "baseline" }}>
            <FieldLabel>Riferimento</FieldLabel>
          </Column>
          <Column align="right" style={{ verticalAlign: "baseline" }}>
            <Text style={metaValueStyle}>#{shortId}</Text>
          </Column>
        </Row>
        <Row>
          <Column style={{ verticalAlign: "baseline" }}>
            <FieldLabel>Stato ticket</FieldLabel>
          </Column>
          <Column align="right" style={{ verticalAlign: "baseline" }}>
            <Text style={{ ...metaValueStyle, color: COLORS.danger }}>
              Invalidati
            </Text>
          </Column>
        </Row>
      </Card>

      {/* Info */}
      <Card tone="danger">
        <Text style={infoTitle}>Cosa succede ai tuoi ticket</Text>
        <Text style={infoBody}>
          I ticket QR collegati a questo ordine sono stati invalidati e non
          consentono più l&apos;accesso ai weekend formativi. Se ritieni si
          tratti di un errore, rispondi a questa email o scrivi a{" "}
          <a
            href="mailto:academy@lacertosus.com"
            style={{ color: COLORS.danger, textDecoration: "underline" }}
          >
            academy@lacertosus.com
          </a>{" "}
          citando il riferimento{" "}
          <strong style={{ fontWeight: 600 }}>#{shortId}</strong>.
        </Text>
      </Card>

      {/* CTA */}
      <Card style={{ marginBottom: 0 }}>
        <MicroLabel>Riparti quando vuoi</MicroLabel>
        <BodyText style={{ marginBottom: "18px" }}>
          I posti per la prossima edizione sono ancora aperti. Esplora i pack
          oppure dai un&apos;occhiata alle masterclass singole.
        </BodyText>
        <PrimaryCTA href={`${appUrl}/pack`}>Esplora i pack</PrimaryCTA>
        <SecondaryCTA href={`${appUrl}/masterclass`} spaced>
          Masterclass
        </SecondaryCTA>
      </Card>
    </EmailShell>
  );
}

const productStyle: CSSProperties = {
  margin: 0,
  color: COLORS.text,
  fontSize: "20px",
  fontWeight: 600,
  letterSpacing: "-0.025em",
  lineHeight: "1.25",
  fontFamily: DISPLAY_FONT,
};

const metaValueStyle: CSSProperties = {
  margin: 0,
  color: COLORS.text,
  fontSize: "14px",
  fontWeight: 600,
  fontFamily: FONT,
};

const infoTitle: CSSProperties = {
  margin: "0 0 6px",
  color: COLORS.danger,
  fontSize: "15px",
  fontWeight: 600,
  fontFamily: FONT,
};

const infoBody: CSSProperties = {
  margin: 0,
  color: COLORS.text,
  fontSize: "14px",
  lineHeight: "1.65",
  fontFamily: FONT,
};
