import type { CSSProperties } from "react";
import { Section, Row, Column, Text, Link } from "@react-email/components";
import { EDITION } from "@/lib/constants/edition";
import {
  EmailShell,
  Card,
  MicroLabel,
  TagChip,
  FieldLabel,
  SecondaryCTA,
  Heading,
  BodyText,
  Mark,
  COLORS,
  FONT,
  DISPLAY_FONT,
} from "./_shared";

interface OrderConfirmationEmailProps {
  userName: string;
  packName: string;
  orderTotal: string;
  orderId: string;
  ticketCount: number;
  appUrl: string;
  /** Edition label of the order, e.g. "2027/28". Defaults to the current one. */
  editionLabel?: string;
}

export function OrderConfirmationEmail({
  userName,
  packName,
  orderTotal,
  orderId,
  ticketCount,
  appUrl,
  editionLabel = EDITION.label,
}: OrderConfirmationEmailProps) {
  const shortId = orderId.slice(0, 8).toUpperCase();
  const firstName = userName?.trim().split(/\s+/)[0] || "";
  const ticketCopy =
    ticketCount === 1
      ? "Il tuo ticket QR è pronto nel tuo account."
      : `I tuoi ${ticketCount} ticket QR sono pronti nel tuo account.`;

  return (
    <EmailShell
      appUrl={appUrl}
      preview={`Il tuo ordine #${shortId} è confermato — ${packName}`}
    >
      {/* Hero */}
      <MicroLabel>Ordine confermato · #{shortId}</MicroLabel>
      <Heading size="lg">
        {firstName ? (
          <>
            Grazie <Mark>{firstName}.</Mark>
          </>
        ) : (
          "Grazie."
        )}
      </Heading>
      <Heading size="md" muted>
        Il tuo posto è confermato.
      </Heading>
      <BodyText muted style={{ marginTop: "12px" }}>
        Abbiamo ricevuto il pagamento e{" "}
        {ticketCopy.charAt(0).toLowerCase() + ticketCopy.slice(1)} Mostra il QR
        al check-in di ogni weekend formativo.
      </BodyText>

      <div style={{ height: "10px" }} />

      {/* Wallet pass — the hero of the email */}
      {ticketCount > 0 && (
        <>
          <WalletPass
            packName={packName}
            ticketCount={ticketCount}
            shortId={shortId}
            editionLabel={editionLabel}
            href={`${appUrl}/account/tickets`}
          />
          <Text style={passNote}>
            Tocca il pass per aprire il QR di check-in. Non serve stamparlo —
            basta mostrarlo dal telefono all&apos;ingresso.
          </Text>
        </>
      )}

      {/* Payment summary — total + method only (details are in the pass) */}
      <Card>
        <MicroLabel>Riepilogo pagamento</MicroLabel>
        <Row>
          <Column style={{ verticalAlign: "top", paddingRight: "16px" }}>
            <FieldLabel>Totale pagato</FieldLabel>
            <Text style={totalStyle}>{orderTotal}</Text>
            <FieldLabel style={{ fontSize: "12px", color: COLORS.lightMuted }}>
              IVA inclusa
            </FieldLabel>
          </Column>
          <Column align="right" style={{ verticalAlign: "top" }}>
            <FieldLabel>Metodo</FieldLabel>
            <Text style={methodStyle}>Stripe</Text>
            <TagChip dot>Confermato</TagChip>
          </Column>
        </Row>
      </Card>

      {/* Next steps */}
      <Card>
        <MicroLabel>Cosa succede ora</MicroLabel>
        <NextStep
          n={1}
          title="Salva questa email"
          body="Ti serve come prova d'acquisto e contiene i riferimenti del tuo ordine."
        />
        <NextStep
          n={2}
          title="Calendario in arrivo"
          body="Prima di ogni weekend formativo riceverai una email con date, orari e indicazioni operative."
        />
        <NextStep
          n={3}
          title="Tutto sempre nel tuo account"
          body="Ticket, ordini e dettagli del percorso sono accessibili in qualsiasi momento dall'area personale."
          last
        />
        <div style={{ marginTop: "20px", textAlign: "center" }}>
          <SecondaryCTA href={`${appUrl}/account`}>
            Vai al mio account
          </SecondaryCTA>
        </div>
      </Card>

      {/* Trust note */}
      <Card tone="canvas" style={{ marginBottom: 0 }}>
        <Text style={trustText}>
          <strong style={{ color: COLORS.text, fontWeight: 600 }}>
            14 giorni di recesso
          </strong>{" "}
          — come previsto dal Codice del Consumo, puoi annullare l&apos;ordine
          gratuitamente fino a 14 giorni prima dell&apos;inizio del percorso.
          Per qualsiasi dubbio rispondi a questa email o scrivi a{" "}
          <a
            href="mailto:academy@lacertosus.com"
            style={{ color: COLORS.orangeInk, textDecoration: "underline" }}
          >
            academy@lacertosus.com
          </a>
          .
        </Text>
      </Card>
    </EmailShell>
  );
}

/* ──────────────────────────────────────────────────────────────
   Wallet pass — flat Ink ticket stub, fully clickable.
   No fake QR: the real QR lives in the account.
─────────────────────────────────────────────────────────────── */
function WalletPass({
  packName,
  ticketCount,
  shortId,
  href,
  editionLabel,
}: {
  packName: string;
  ticketCount: number;
  shortId: string;
  href: string;
  editionLabel: string;
}) {
  return (
    <Link href={href} style={{ textDecoration: "none", color: "inherit" }}>
      <Section style={passStyle}>
        <div style={{ padding: "24px 24px 6px" }}>
          <Row>
            <Column style={{ verticalAlign: "middle" }}>
              <Text style={passEyebrow}>Lacertosus · Wallet</Text>
            </Column>
            <Column align="right" style={{ verticalAlign: "middle" }}>
              <TagChip tone="orange">
                {ticketCount} {ticketCount === 1 ? "ticket" : "ticket"}
              </TagChip>
            </Column>
          </Row>
          <Text style={passTitle}>{packName}</Text>
          <Text style={passEdition}>Edizione {editionLabel}</Text>
        </div>

        {/* Stats */}
        <div style={{ padding: "0 24px 22px" }}>
          <table
            role="presentation"
            cellPadding={0}
            cellSpacing={0}
            border={0}
            width="100%"
            style={{
              borderTop: `1px solid ${COLORS.inkLine}`,
              borderBottom: `1px solid ${COLORS.inkLine}`,
            }}
          >
            <tbody>
              <tr>
                <td style={statCell}>
                  <div style={statLabel}>Ordine</div>
                  <div style={statValue}>#{shortId}</div>
                </td>
                <td style={{ ...statCell, ...statDivider }}>
                  <div style={statLabel}>Pass</div>
                  <div style={statValue}>
                    {String(ticketCount).padStart(2, "0")}
                  </div>
                </td>
                <td style={{ ...statCell, ...statDivider }}>
                  <div style={statLabel}>Stato</div>
                  <div style={{ ...statValue, color: COLORS.orange }}>
                    Attivo
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Tap target — orange pill on Ink */}
        <div style={{ padding: "0 24px 24px", textAlign: "center" }}>
          <Text style={passHint}>Tocca per aprire</Text>
          <span style={passCta}>Visualizza il QR di check-in</span>
        </div>
      </Section>
    </Link>
  );
}

function NextStep({
  n,
  title,
  body,
  last = false,
}: {
  n: number;
  title: string;
  body: string;
  last?: boolean;
}) {
  return (
    <Row style={{ marginBottom: last ? 0 : "16px" }}>
      <Column
        style={{ verticalAlign: "top", width: "40px", paddingRight: "12px" }}
      >
        <div style={stepBadge}>{n}</div>
      </Column>
      <Column style={{ verticalAlign: "top" }}>
        <Text style={stepTitle}>{title}</Text>
        <Text style={stepBody}>{body}</Text>
      </Column>
    </Row>
  );
}

/* ──────────────────────────────────────────────────────────────
   Styles
─────────────────────────────────────────────────────────────── */
const passNote: CSSProperties = {
  margin: "10px 8px 22px",
  color: COLORS.muted,
  fontSize: "13px",
  lineHeight: "1.55",
  textAlign: "center",
  fontFamily: FONT,
};

const totalStyle: CSSProperties = {
  margin: "4px 0 2px",
  color: COLORS.text,
  fontSize: "30px",
  fontWeight: 600,
  letterSpacing: "-0.035em",
  lineHeight: "1.1",
  fontFamily: DISPLAY_FONT,
};

const methodStyle: CSSProperties = {
  margin: "4px 0 8px",
  color: COLORS.text,
  fontSize: "16px",
  fontWeight: 600,
  fontFamily: FONT,
};

const trustText: CSSProperties = {
  margin: 0,
  color: COLORS.muted,
  fontSize: "13px",
  lineHeight: "1.6",
  fontFamily: FONT,
};

const passStyle: CSSProperties = {
  marginBottom: "4px",
  background: COLORS.ink,
  borderRadius: "24px",
};

const passEyebrow: CSSProperties = {
  margin: 0,
  color: COLORS.inkMuted,
  fontSize: "13px",
  fontWeight: 500,
  fontFamily: FONT,
};

const passTitle: CSSProperties = {
  margin: "22px 0 6px",
  color: COLORS.white,
  fontSize: "30px",
  fontWeight: 600,
  letterSpacing: "-0.035em",
  lineHeight: "1.08",
  fontFamily: DISPLAY_FONT,
};

const passEdition: CSSProperties = {
  margin: "0 0 20px",
  color: COLORS.inkMuted,
  fontSize: "14px",
  fontWeight: 500,
  fontFamily: FONT,
};

const statCell: CSSProperties = {
  padding: "14px 8px",
  textAlign: "center",
  verticalAlign: "middle",
};

const statDivider: CSSProperties = {
  borderLeft: `1px solid ${COLORS.inkLine}`,
};

const statLabel: CSSProperties = {
  color: COLORS.inkMuted,
  fontSize: "12px",
  fontWeight: 500,
  fontFamily: FONT,
  marginBottom: "4px",
};

const statValue: CSSProperties = {
  color: COLORS.white,
  fontSize: "18px",
  fontWeight: 600,
  letterSpacing: "-0.02em",
  fontFamily: DISPLAY_FONT,
};

const passHint: CSSProperties = {
  margin: "0 0 10px",
  color: COLORS.inkMuted,
  fontSize: "12px",
  fontWeight: 500,
  fontFamily: FONT,
};

const passCta: CSSProperties = {
  display: "inline-block",
  background: COLORS.orange,
  color: COLORS.ink,
  borderRadius: "999px",
  padding: "15px 26px",
  fontSize: "15px",
  fontWeight: 500,
  lineHeight: "1.2",
  fontFamily: FONT,
};

const stepBadge: CSSProperties = {
  background: COLORS.ink,
  color: COLORS.orange,
  width: "28px",
  height: "28px",
  lineHeight: "28px",
  borderRadius: "999px",
  textAlign: "center",
  fontSize: "13px",
  fontWeight: 600,
  fontFamily: DISPLAY_FONT,
};

const stepTitle: CSSProperties = {
  margin: "3px 0 2px",
  color: COLORS.text,
  fontSize: "15px",
  fontWeight: 600,
  fontFamily: FONT,
};

const stepBody: CSSProperties = {
  margin: 0,
  color: COLORS.muted,
  fontSize: "14px",
  lineHeight: "1.55",
  fontFamily: FONT,
};
