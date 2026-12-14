/**
 * Shared building blocks for transactional emails — Academy 2027 (v27) design.
 * Email translation of the v27 tokens (globals.css `@theme` v27):
 *   - flat surfaces: canvas #f5f5f7, white cards with a 1px ring, solid Ink blocks
 *   - rounded cards/pills, titles capped at weight 600 (client rule)
 *   - no gradients, shadows, rgba or text glyphs used as icons (Outlook-safe hex only)
 *   - Archivo/Manrope where the client loads web fonts, system stack elsewhere
 *   - inline styles only (Outlook + Gmail safe)
 */
import type { CSSProperties, ReactNode } from "react";
import {
  Html,
  Head,
  Body,
  Container,
  Section,
  Row,
  Column,
  Text,
  Link,
  Img,
  Preview,
  Button,
} from "@react-email/components";

/* ──────────────────────────────────────────────────────────────
   Tokens (rgba pre-blended to hex: Outlook ignores alpha)
─────────────────────────────────────────────────────────────── */
export const COLORS = {
  orange: "#F09226",
  /** Orange text on white: #F09226 fails contrast. */
  orangeInk: "#a85a00",
  /** v27 peach (orange 14% on white). */
  peach: "#fdf0e1",
  ink: "#1a1a1a",
  /** Hairline on Ink (white 10% on #1a1a1a). */
  inkLine: "#313131",
  /** Secondary text on Ink (white 60%). */
  inkMuted: "#a3a3a3",
  white: "#ffffff",
  bg: "#f5f5f7",
  surface: "#ffffff",
  border: "#e5e5ea",
  text: "#1a1a1a",
  muted: "#636366",
  lightMuted: "#8e8e93",
  danger: "#b91c1c",
  dangerSoft: "#f9eded",
  dangerLine: "#f2d6d6",
} as const;

export const FONT =
  "Manrope, -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
export const DISPLAY_FONT =
  "Archivo, -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";

// Loaded only by clients that honour web fonts (Apple Mail, iOS); others fall back.
const WEB_FONTS =
  "@import url('https://fonts.googleapis.com/css2?family=Archivo:wght@500;600&family=Manrope:wght@400;500;600&display=swap');";

/* ──────────────────────────────────────────────────────────────
   Email shell
─────────────────────────────────────────────────────────────── */
export function EmailShell({
  preview,
  appUrl,
  children,
}: {
  preview: string;
  appUrl: string;
  children: ReactNode;
}) {
  const host = appUrl.replace(/^https?:\/\//, "");
  return (
    <Html lang="it">
      <Head>
        <style>{WEB_FONTS}</style>
      </Head>
      <Preview>{preview}</Preview>
      <Body style={shellStyles.body}>
        <Container style={shellStyles.container}>
          {/* Wordmark — same pairing as the v27 nav logo (LACERTOSUS grey over ACADEMY ink) */}
          <Section style={shellStyles.brand}>
            <Link href={appUrl}>
              <Img
                src={`${appUrl}/logo-idle.svg`}
                alt=""
                width={93}
                style={shellStyles.brandTop}
              />
              <Img
                src={`${appUrl}/scritta-academy-dark.svg`}
                alt="Lacertosus Academy"
                width={160}
                style={shellStyles.brandBottom}
              />
            </Link>
          </Section>

          <Section style={shellStyles.bodyCard}>{children}</Section>

          <Section style={shellStyles.footer}>
            <Img
              src={`${appUrl}/logo.svg`}
              alt="Lacertosus Academy"
              width={180}
              style={shellStyles.footerLogo}
            />
            <Text style={shellStyles.footerText}>
              Hai bisogno di aiuto? Scrivici a{" "}
              <Link
                href="mailto:academy@lacertosus.com"
                style={shellStyles.footerLink}
              >
                academy@lacertosus.com
              </Link>
              .
            </Text>
            <Text style={shellStyles.footerText}>
              <Link href={appUrl} style={shellStyles.footerLink}>
                {host}
              </Link>
              {" · "}© {new Date().getFullYear()} Lacertosus Academy
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

/* ──────────────────────────────────────────────────────────────
   Building blocks
─────────────────────────────────────────────────────────────── */
type TagTone = "peach" | "ink" | "orange" | "danger";

const TAG_TONES: Record<TagTone, CSSProperties> = {
  peach: { background: COLORS.peach, color: COLORS.ink },
  ink: { background: COLORS.ink, color: COLORS.white },
  orange: { background: COLORS.orange, color: COLORS.ink },
  danger: { background: COLORS.dangerSoft, color: COLORS.danger },
};

/** v27 `Tag`: small rounded chip (inline). */
export function TagChip({
  children,
  tone = "peach",
  dot = false,
}: {
  children: ReactNode;
  tone?: TagTone;
  dot?: boolean;
}) {
  return (
    <span style={{ ...tagStyle, ...TAG_TONES[tone] }}>
      {dot && (
        <span
          style={{
            ...dotStyle,
            background: tone === "danger" ? COLORS.danger : COLORS.orange,
          }}
        />
      )}
      {children}
    </span>
  );
}

/** Section eyebrow rendered as a v27 Tag. */
export function MicroLabel({
  children,
  tone = "peach",
  style,
}: {
  children: ReactNode;
  tone?: TagTone;
  style?: CSSProperties;
}) {
  return (
    <Text style={{ margin: "0 0 14px", ...style }}>
      <TagChip tone={tone}>{children}</TagChip>
    </Text>
  );
}

/** Small muted field label (sentence case, no tracking). */
export function FieldLabel({
  children,
  style,
}: {
  children: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <Text
      style={{
        margin: 0,
        color: COLORS.muted,
        fontSize: "13px",
        fontWeight: 500,
        lineHeight: "1.4",
        fontFamily: FONT,
        ...style,
      }}
    >
      {children}
    </Text>
  );
}

export function Card({
  children,
  tone = "light",
  style,
}: {
  children: ReactNode;
  tone?: "light" | "canvas" | "danger";
  style?: CSSProperties;
}) {
  const tones = {
    light: { background: COLORS.surface, border: `1px solid ${COLORS.border}` },
    canvas: { background: COLORS.bg, border: `1px solid ${COLORS.bg}` },
    danger: {
      background: COLORS.dangerSoft,
      border: `1px solid ${COLORS.dangerLine}`,
    },
  } as const;
  return (
    <Section
      style={{
        ...tones[tone],
        borderRadius: "18px",
        marginBottom: "14px",
        ...style,
      }}
    >
      <div style={{ padding: "22px 24px" }}>{children}</div>
    </Section>
  );
}

export function MetaRow({
  label,
  value,
  valueBold = false,
  emphasize = false,
}: {
  label: string;
  value: string;
  valueBold?: boolean;
  emphasize?: boolean;
}) {
  return (
    <Row style={{ marginBottom: "8px" }}>
      <Column style={{ verticalAlign: "baseline" }}>
        <FieldLabel style={{ fontSize: emphasize ? "14px" : "13px" }}>
          {label}
        </FieldLabel>
      </Column>
      <Column align="right" style={{ verticalAlign: "baseline" }}>
        <Text
          style={{
            margin: 0,
            color: COLORS.text,
            fontSize: emphasize ? "26px" : "14px",
            fontWeight: emphasize || valueBold ? 600 : 500,
            letterSpacing: emphasize ? "-0.03em" : "0",
            lineHeight: emphasize ? "1.1" : "1.4",
            fontFamily: emphasize ? DISPLAY_FONT : FONT,
          }}
        >
          {value}
        </Text>
      </Column>
    </Row>
  );
}

/** Orange pill CTA (v27 `orange`, flattened). */
export function PrimaryCTA({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Button href={href} style={{ ...pillBase, ...pillOrange }}>
      {children}
    </Button>
  );
}

/** Ink pill CTA (v27 `ink`). */
export function SecondaryCTA({
  href,
  children,
  spaced = false,
}: {
  href: string;
  children: ReactNode;
  /** Adds a left gap when placed next to another CTA. */
  spaced?: boolean;
}) {
  return (
    <Button
      href={href}
      style={{
        ...pillBase,
        ...pillInk,
        marginLeft: spaced ? "8px" : 0,
      }}
    >
      {children}
    </Button>
  );
}

/** Orange highlighter behind a word (v27 `Mark`, flat version). */
export function Mark({ children }: { children: ReactNode }) {
  return (
    <span
      style={{
        background: COLORS.orange,
        color: COLORS.ink,
        borderRadius: "6px",
        padding: "0 6px",
      }}
    >
      {children}
    </span>
  );
}

export function Heading({
  children,
  size = "lg",
  muted = false,
  style,
}: {
  children: ReactNode;
  size?: "lg" | "md" | "sm";
  muted?: boolean;
  style?: CSSProperties;
}) {
  const sizes = {
    lg: { fontSize: "34px", lineHeight: "1.08", letterSpacing: "-0.035em" },
    md: { fontSize: "22px", lineHeight: "1.2", letterSpacing: "-0.025em" },
    sm: { fontSize: "17px", lineHeight: "1.3", letterSpacing: "-0.015em" },
  } as const;
  return (
    <Text
      style={{
        margin: "0 0 8px",
        color: muted ? COLORS.muted : COLORS.text,
        fontWeight: 600,
        fontFamily: DISPLAY_FONT,
        ...sizes[size],
        ...style,
      }}
    >
      {children}
    </Text>
  );
}

export function BodyText({
  children,
  muted = false,
  style,
}: {
  children: ReactNode;
  muted?: boolean;
  style?: CSSProperties;
}) {
  return (
    <Text
      style={{
        margin: "0 0 12px",
        color: muted ? COLORS.muted : COLORS.text,
        fontSize: "15px",
        lineHeight: "1.6",
        fontFamily: FONT,
        ...style,
      }}
    >
      {children}
    </Text>
  );
}

export function Divider() {
  return (
    <div
      style={{
        height: "1px",
        lineHeight: "1px",
        fontSize: "1px",
        background: COLORS.border,
        margin: "16px 0",
      }}
    />
  );
}

/* ──────────────────────────────────────────────────────────────
   Internal styles
─────────────────────────────────────────────────────────────── */
const shellStyles = {
  body: {
    backgroundColor: COLORS.bg,
    fontFamily: FONT,
    color: COLORS.text,
    margin: 0,
    padding: 0,
  } as CSSProperties,
  container: {
    maxWidth: "600px",
    margin: "0 auto",
    padding: "28px 12px 36px",
  } as CSSProperties,
  brand: {
    padding: "6px 0 22px",
    textAlign: "center" as const,
  } as CSSProperties,
  brandTop: {
    display: "block",
    margin: "0 auto 5px",
    width: "93px",
    height: "auto",
  } as CSSProperties,
  brandBottom: {
    display: "block",
    margin: "0 auto",
    width: "160px",
    height: "auto",
  } as CSSProperties,
  bodyCard: {
    background: COLORS.surface,
    border: `1px solid ${COLORS.border}`,
    borderRadius: "24px",
    padding: "34px 26px 28px",
  } as CSSProperties,
  footer: {
    background: COLORS.ink,
    borderRadius: "24px",
    padding: "30px 24px 26px",
    textAlign: "center" as const,
    marginTop: "12px",
  } as CSSProperties,
  footerLogo: {
    display: "block",
    margin: "0 auto 18px",
    width: "180px",
    maxWidth: "100%",
    height: "auto",
  } as CSSProperties,
  footerText: {
    margin: "4px 0",
    color: COLORS.inkMuted,
    fontSize: "13px",
    lineHeight: "1.6",
    fontFamily: FONT,
  } as CSSProperties,
  footerLink: {
    color: COLORS.orange,
    textDecoration: "none",
    fontWeight: 600,
  } as CSSProperties,
};

const tagStyle: CSSProperties = {
  display: "inline-block",
  borderRadius: "8px",
  padding: "6px 12px",
  fontSize: "12px",
  fontWeight: 500,
  lineHeight: "1.3",
  fontFamily: FONT,
};

const dotStyle: CSSProperties = {
  display: "inline-block",
  width: "7px",
  height: "7px",
  borderRadius: "999px",
  marginRight: "7px",
  verticalAlign: "1px",
};

const pillBase: CSSProperties = {
  display: "inline-block",
  borderRadius: "999px",
  padding: "15px 26px",
  fontSize: "15px",
  fontWeight: 500,
  lineHeight: "1.2",
  textDecoration: "none",
  fontFamily: FONT,
};

const pillOrange: CSSProperties = {
  background: COLORS.orange,
  color: COLORS.ink,
};

const pillInk: CSSProperties = {
  background: COLORS.ink,
  color: COLORS.white,
};
