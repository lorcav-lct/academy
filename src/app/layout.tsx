import type { Metadata } from "next";
import { Lexend, Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ChromeSwitch } from "@/components/v27/shell/chrome-switch";
import { SiteNav } from "@/components/v27/shell/site-nav";
import { SiteFooter } from "@/components/v27/shell/site-footer";
import { WhatsAppFloat } from "@/components/layout/whatsapp-float";
import { ContactCard } from "@/components/v27/shell/contact-card";
// Lead capture disattivato (tab fisso "Voglio rimanere aggiornato" + popup exit-intent).
// import { LeadCaptureFloat } from "@/components/layout/lead-capture-float";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { LenisProvider } from "@/components/providers/lenis-provider";
import { CookieConsentProvider } from "@/components/providers/cookie-consent";
import "./globals.css";

const lexend = Lexend({
  subsets: ["latin"],
  variable: "--font-lexend",
  display: "swap",
});

// 2027 redesign faces, shared with the Lacertosus B2B portal and self-hosted
// (latin + latin-ext subsets, OFL licenses in ./fonts/LICENZE).
// Manrope = body, Archivo = display/headings.
const manrope = localFont({
  src: "./fonts/manrope.woff2",
  variable: "--font-manrope",
  weight: "400 800",
  display: "swap",
});
const archivo = localFont({
  src: "./fonts/archivo.woff2",
  variable: "--font-archivo",
  weight: "500 900",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

const SITE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "https://academy.lacertosus.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Lacertosus Academy | Formazione Fitness Professionale",
    template: "%s | Lacertosus Academy",
  },
  description:
    "Percorso formativo unico per professionisti e imprenditori del fitness. FUNCTION, STRENGTH, SCIENCE: 9 mesi di formazione in presenza con tre certificazioni — Functional Strength Master Trainer (CSEN), 2.0 CEU NSCA e Personal Trainer FIPE.",
  keywords: [
    "fitness academy",
    "formazione fitness",
    "personal trainer",
    "strength conditioning",
    "functional training",
    "lacertosus",
    "certificazione personal trainer",
    "diploma CSEN",
    "NSCA CEU",
    "FIPE Personal Trainer",
    "Functional Strength Master Trainer",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "it_IT",
    siteName: "Lacertosus Academy",
    url: SITE_URL,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="it"
      className={`${lexend.variable} ${manrope.variable} ${archivo.variable} ${geistMono.variable}`}
      data-theme="light"
      suppressHydrationWarning
    >
      <body className="min-h-screen antialiased" suppressHydrationWarning>
        <ThemeProvider>
          <LenisProvider>
            <ChromeSwitch legacy={<Navbar />} next={<SiteNav />} />
            <main className="relative">{children}</main>
            <ChromeSwitch legacy={<Footer />} next={<SiteFooter />} />
            <ChromeSwitch legacy={<WhatsAppFloat />} next={<ContactCard />} />
            {/* <LeadCaptureFloat /> — disattivato */}
          </LenisProvider>
        </ThemeProvider>
        <CookieConsentProvider />
      </body>
    </html>
  );
}
