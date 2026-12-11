"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import Link from "next/link";
import { useTheme } from "@/components/providers/theme-provider";
import { MASTERCLASS_LOCATION, type Workshop } from "@/lib/constants/workshops";
import { getMasterclassProducts } from "@/lib/constants/packs";
import { getTeacherBySlug, type Teacher } from "@/lib/constants/teachers";
import { TeacherPortrait } from "@/components/shared/teacher-portrait";
import { fadeUp, staggerContainer } from "@/lib/animations/variants";
import { usePromoForSlug } from "@/lib/promos/client";
import { computePromoPricing } from "@/lib/promos/types";
import { PromoCountdown } from "@/components/shared/promo-countdown";
import {
  CONTENT,
  type MasterclassContent,
  type MasterclassFaq,
} from "@/lib/constants/masterclass-content";

const ORANGE = "#F09226";
const ORANGE_RGB = "240,146,38";

function formatPriceClean(cents: number): string {
  const v = Math.round(cents / 100);
  return `€ ${new Intl.NumberFormat("it-IT").format(v)}`;
}

/* ──────────────────────────────────────────────────────────────
   HOOK — useScrollPast for sticky bottom CTA
─────────────────────────────────────────────────────────────── */
function useScrolledPast(threshold = 600): boolean {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const onScroll = () => setPast(window.scrollY > threshold);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);
  return past;
}

/* ──────────────────────────────────────────────────────────────
   HERO
─────────────────────────────────────────────────────────────── */
function HeroSection({
  workshop,
  content,
  priceLabel,
  originalPriceLabel,
  promoName,
  promoEndsAt,
  isTbd,
  onBuy,
}: {
  workshop: Workshop;
  content: MasterclassContent;
  priceLabel: string | null;
  originalPriceLabel?: string | null;
  promoName?: string | null;
  promoEndsAt?: string | null;
  isTbd: boolean;
  onBuy: () => void;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-50px" });

  // Forced-dark hero (transparent navbar treatment with white nav text)
  const isDark = true;
  const th = "#f5f5fa";
  const tb = "rgba(180,180,200,0.7)";
  const ts = "rgba(140,140,160,0.6)";
  const borderSubtle = "rgba(255,255,255,0.08)";
  const ghost = "rgba(255,255,255,0.03)";

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-[88vh] items-center overflow-hidden pt-24"
      style={{ color: th }}
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 70% 30%, rgba(240,146,38,0.06) 0%, transparent 55%), linear-gradient(180deg, #0a0a0e 0%, #0d0d12 60%, #0a0a0e 100%)",
        }}
      />

      {/* Orange chrome grid + radial vignette (matches home hero) */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(rgba(240,146,38,0.25) 1px, transparent 1px), linear-gradient(90deg, rgba(240,146,38,0.25) 1px, transparent 1px)",
          backgroundSize: "88px 88px",
          maskImage:
            "radial-gradient(ellipse 60% 58% at 50% 50%, transparent 0%, transparent 55%, rgba(0,0,0,0.4) 72%, black 88%, black 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 60% 58% at 50% 50%, transparent 0%, transparent 55%, rgba(0,0,0,0.4) 72%, black 88%, black 100%)",
        }}
      />
      {/* Soft orange wash on center (matches home hero) */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 55% 55% at 50% 50%, rgba(240,146,38,0.08) 0%, transparent 60%)",
        }}
      />

      {/* Concentric arcs top right */}
      <div
        className="pointer-events-none absolute -right-40 -top-40 h-[700px] w-[700px] rounded-full"
        style={{
          border: `70px solid rgba(${ORANGE_RGB},${isDark ? "0.04" : "0.05"})`,
        }}
      />
      <div
        className="pointer-events-none absolute -right-20 -top-20 h-[500px] w-[500px] rounded-full"
        style={{
          border: `1px solid rgba(${ORANGE_RGB},${isDark ? "0.12" : "0.14"})`,
        }}
      />

      {/* Ghost word */}
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 overflow-hidden leading-none">
        <span
          className="block text-center font-black uppercase tracking-tighter"
          style={{ fontSize: "clamp(64px, 17vw, 220px)", color: ghost }}
        >
          {content.domain.split(" ")[0]}
        </span>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-[5%] py-20 md:px-10 md:py-32">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="max-w-4xl"
        >
          {/* Breadcrumb */}
          <motion.div
            variants={fadeUp}
            className="mb-7 flex items-center gap-3 text-[0.62rem] font-bold uppercase tracking-[0.28em]"
            style={{ color: ts }}
          >
            <Link
              href="/masterclass"
              className="transition-opacity hover:opacity-70"
            >
              Masterclass
            </Link>
            <span style={{ opacity: 0.5 }}>/</span>
            <span style={{ color: ORANGE }}>{content.domain}</span>
          </motion.div>

          {/* Eyebrow */}
          <motion.div
            variants={fadeUp}
            className="mb-7 flex items-center gap-4"
          >
            <div className="h-px w-10" style={{ background: ORANGE }} />
            <span
              className="text-[0.7rem] font-black uppercase tracking-[0.34em]"
              style={{ color: ORANGE }}
            >
              — Masterclass Specialistico
            </span>
          </motion.div>

          {/* Title */}
          <motion.h1
            variants={fadeUp}
            className="font-black tracking-[-0.025em] leading-[0.9]"
            style={{
              fontSize: "clamp(2.4rem, 7.5vw, 5.6rem)",
              color: th,
            }}
          >
            <span className="gradient-text">{workshop.title}</span>
          </motion.h1>

          {/* Trainer headline + pitch */}
          <motion.div variants={fadeUp} className="mt-7 max-w-2xl">
            <p
              className="text-[1.05rem] font-bold leading-snug md:text-[1.15rem]"
              style={{ color: th }}
            >
              {content.trainerHeadline}
            </p>
            <p
              className="mt-2 text-[0.95rem] leading-[1.65] md:text-[1rem]"
              style={{ color: tb }}
            >
              {content.trainerPitch}
            </p>
          </motion.div>

          {/* Key info — non riquadrato, layout pulito a tre voci */}
          <motion.div
            variants={fadeUp}
            className="mt-9 flex flex-wrap items-baseline gap-x-10 gap-y-4"
          >
            {[
              { v: "100%", l: "In presenza" },
              { v: workshop.duration, l: "Durata" },
              {
                v:
                  workshop.date && workshop.date !== "Da definire"
                    ? workshop.date
                    : "Da definire",
                l: "Data",
              },
              // Con promo attiva il prezzo passa al blocco prominente sotto.
              ...(promoName
                ? []
                : [{ v: priceLabel ?? "TBD", l: "Prezzo singolo" }]),
            ].map((s) => (
              <div key={s.l} className="flex flex-col">
                <span
                  className="text-[0.58rem] font-bold uppercase tracking-[0.28em]"
                  style={{ color: ts }}
                >
                  {s.l}
                </span>
                <span
                  className="mt-1 font-black leading-none tabular-nums text-[1.6rem] md:text-[1.85rem]"
                  style={{ color: th }}
                >
                  {s.v}
                </span>
              </div>
            ))}
          </motion.div>

          {/* Sede — sempre indicata sotto la data */}
          <motion.div
            variants={fadeUp}
            className="mt-6 flex items-center gap-2.5"
          >
            <svg
              viewBox="0 0 24 24"
              width="14"
              height="14"
              fill={ORANGE}
              aria-hidden="true"
              className="shrink-0"
            >
              <path d="M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" />
            </svg>
            <div className="flex flex-col">
              <span
                className="text-[0.58rem] font-bold uppercase tracking-[0.28em]"
                style={{ color: ts }}
              >
                Luogo
              </span>
              <span
                className="mt-0.5 text-[0.95rem] font-bold"
                style={{ color: th }}
              >
                {MASTERCLASS_LOCATION}
              </span>
            </div>
          </motion.div>

          {/* Orari — solo se definiti per questa masterclass */}
          {workshop.schedule && workshop.schedule.length > 0 && (
            <motion.div
              variants={fadeUp}
              className="mt-4 flex items-center gap-2.5"
            >
              <svg
                viewBox="0 0 24 24"
                width="14"
                height="14"
                fill={ORANGE}
                aria-hidden="true"
                className="shrink-0"
              >
                <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 10.6V6h-2v7.4l5 3 1-1.7-4-2.1z" />
              </svg>
              <div className="flex flex-col">
                <span
                  className="text-[0.58rem] font-bold uppercase tracking-[0.28em]"
                  style={{ color: ts }}
                >
                  Orari
                </span>
                <span
                  className="mt-0.5 text-[0.95rem] font-bold tabular-nums"
                  style={{ color: th }}
                >
                  {workshop.schedule.join("  ·  ")}
                </span>
              </div>
            </motion.div>
          )}

          {/* Prezzo promo prominente — solo quando è attiva una promo */}
          {promoName && (
            <motion.div variants={fadeUp} className="mt-9">
              <span
                className="flex items-center gap-2 text-[0.58rem] font-bold uppercase tracking-[0.28em]"
                style={{ color: ts }}
              >
                Prezzo singolo
                <span
                  className="px-2 py-0.5 text-[0.55rem] font-black tracking-[0.18em]"
                  style={{ background: ORANGE, color: "#111" }}
                >
                  {promoName}
                </span>
              </span>
              <div className="mt-2 flex items-baseline gap-3 flex-wrap">
                {originalPriceLabel && (
                  <span
                    className="text-[1.6rem] md:text-[2rem] font-semibold leading-none tabular-nums line-through"
                    style={{ color: ts }}
                  >
                    {originalPriceLabel}
                  </span>
                )}
                <span
                  className="text-[clamp(2.8rem,6vw,4.2rem)] font-black leading-none tracking-[-0.025em] tabular-nums"
                  style={{ color: th }}
                >
                  {priceLabel ?? "TBD"}
                </span>
                <span
                  className="text-[0.7rem] font-bold uppercase tracking-[0.16em]"
                  style={{ color: ts }}
                >
                  IVA incl.
                </span>
              </div>
              <PromoCountdown
                endsAt={promoEndsAt}
                color={ORANGE}
                mutedColor={ts}
                className="mt-3"
              />
            </motion.div>
          )}

          {/* CTA row */}
          <motion.div
            variants={fadeUp}
            className="mt-10 flex flex-wrap items-center gap-4"
          >
            <button
              onClick={onBuy}
              className="inline-flex items-center justify-between gap-3 px-7 py-4 text-[0.78rem] font-black uppercase tracking-[0.16em] transition-all duration-200 hover:opacity-90"
              style={{ background: ORANGE, color: "#111" }}
            >
              <span>{isTbd ? "Lascia il tuo interesse" : "Acquista"}</span>
              <span aria-hidden className="text-base">
                →
              </span>
            </button>
            <Link
              href="/pack"
              className="inline-flex items-center justify-center gap-2 px-6 py-4 text-[0.74rem] font-bold uppercase tracking-[0.18em] transition-opacity hover:opacity-70"
              style={{
                color: th,
                border: `1px solid ${borderSubtle}`,
              }}
            >
              <span>Includilo nel pack PRO/ELITE</span>
            </Link>
          </motion.div>

          {/* Scarcity / hint */}
          <motion.p
            variants={fadeUp}
            className="mt-5 text-[0.72rem] font-semibold tracking-[0.04em]"
            style={{ color: ts }}
          >
            {isTbd
              ? "Posti e prezzo in definizione · Lasciando interesse hai priorità sull'edizione 2026/27."
              : "Posti limitati · Edizione 2026/27"}
          </motion.p>
        </motion.div>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────
   TRAINER SPOTLIGHT
─────────────────────────────────────────────────────────────── */
function TrainerSpotlight({
  workshop,
  content,
  isDark,
}: {
  workshop: Workshop;
  content: MasterclassContent;
  isDark: boolean;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-80px" });

  const th = isDark ? "#f5f5fa" : "#0a0a1a";
  const tb = isDark ? "rgba(180,180,200,0.65)" : "#555555";
  const ts = isDark ? "rgba(120,120,140,0.5)" : "#888888";
  const borderSubtle = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";
  const cardBg = isDark ? "rgba(6,6,16,0.55)" : "rgba(250,250,252,0.7)";

  const teachers: Teacher[] = workshop.teacherSlugs
    .map((s) => getTeacherBySlug(s))
    .filter((t): t is Teacher => Boolean(t));

  return (
    <section
      ref={sectionRef}
      className="themed-section relative overflow-hidden py-24 md:py-28"
    >
      <div className="absolute inset-0 section-bg-alt" />

      <div className="relative z-10 mx-auto max-w-[1440px] px-[5%] md:px-10">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="mb-12 md:mb-14"
        >
          <motion.div
            variants={fadeUp}
            className="mb-5 flex items-center gap-3"
          >
            <div
              className="h-px w-8"
              style={{ background: `rgba(${ORANGE_RGB},0.55)` }}
            />
            <span
              className="text-[0.7rem] font-black uppercase tracking-[0.34em]"
              style={{ color: ORANGE }}
            >
              — La Faculty
            </span>
          </motion.div>

          <motion.h2
            variants={fadeUp}
            className="max-w-3xl font-black leading-[1.02] tracking-[-0.025em]"
            style={{
              fontSize: "clamp(1.8rem, 4.2vw, 3.4rem)",
              color: th,
            }}
          >
            {content.trainerHeadline}
          </motion.h2>
        </motion.div>

        {teachers.length > 0 ? (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate={isInView ? "visible" : "hidden"}
            className={`grid gap-6 md:gap-8 ${teachers.length > 1 ? "md:grid-cols-2" : ""}`}
          >
            {teachers.map((t) => (
              <motion.article
                key={t.slug}
                variants={fadeUp}
                className="relative overflow-hidden grid grid-cols-1 md:grid-cols-[minmax(220px,42%)_1fr]"
                style={{
                  background: cardBg,
                  border: `1px solid ${borderSubtle}`,
                  backdropFilter: "blur(2px)",
                }}
              >
                {/* Portrait — 4:5, full height on desktop */}
                <div className="relative w-full md:h-full">
                  <TeacherPortrait
                    teacher={t}
                    sizes="(max-width: 768px) 100vw, 42vw"
                    fallbackTheme={isDark ? "dark" : "light"}
                  />
                </div>

                {/* Info column */}
                <div className="relative flex flex-col justify-between p-6 md:p-8">
                  <div
                    className="absolute top-0 left-0 right-0 h-[2px] md:h-full md:w-[2px] md:right-auto"
                    style={{
                      background: `linear-gradient(90deg, ${ORANGE}, rgba(${ORANGE_RGB},0.05))`,
                    }}
                  />
                  <div>
                    <p
                      className="text-[1.25rem] md:text-[1.4rem] font-black leading-[1.05] tracking-[-0.015em]"
                      style={{ color: th }}
                    >
                      {t.name}
                    </p>
                    <p
                      className="mt-2 text-[0.74rem] font-bold uppercase tracking-[0.18em]"
                      style={{ color: ORANGE }}
                    >
                      {t.role}
                    </p>
                  </div>
                  {t.talkTitle && (
                    <div
                      className="mt-6 px-4 py-3 border-l-2"
                      style={{
                        background: `rgba(${ORANGE_RGB},0.06)`,
                        borderLeftColor: ORANGE,
                      }}
                    >
                      <p
                        className="text-[0.6rem] font-black tracking-[0.28em] uppercase mb-1"
                        style={{ color: ORANGE }}
                      >
                        Intervento
                      </p>
                      <p
                        className="text-[0.88rem] leading-snug font-semibold"
                        style={{ color: th }}
                      >
                        {t.talkTitle}
                      </p>
                    </div>
                  )}
                </div>
              </motion.article>
            ))}
          </motion.div>
        ) : (
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate={isInView ? "visible" : "hidden"}
            className="p-7 md:p-8"
            style={{
              background: isDark
                ? `linear-gradient(135deg, rgba(${ORANGE_RGB},0.09) 0%, rgba(6,6,16,0.85) 100%)`
                : `linear-gradient(135deg, rgba(${ORANGE_RGB},0.07) 0%, rgba(255,255,255,0.95) 100%)`,
              border: `1px solid rgba(${ORANGE_RGB},0.28)`,
            }}
          >
            <p
              className="text-[0.62rem] font-black uppercase tracking-[0.32em]"
              style={{ color: ORANGE }}
            >
              Faculty in finalizzazione
            </p>
            <p
              className="mt-3 text-[1rem] leading-[1.65] md:text-[1.05rem]"
              style={{ color: tb }}
            >
              {content.trainerPitch}
            </p>
            <p
              className="mt-4 text-[0.85rem] font-semibold"
              style={{ color: ts }}
            >
              Lascia il tuo interesse: sei tra i primi a essere contattato
              all&rsquo;annuncio.
            </p>
          </motion.div>
        )}
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────
   HOOK SECTION — big problem statement
─────────────────────────────────────────────────────────────── */
function HookSection({
  content,
  isDark,
}: {
  content: MasterclassContent;
  isDark: boolean;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });

  const th = isDark ? "#f5f5fa" : "#0a0a1a";
  const tb = isDark ? "rgba(180,180,200,0.65)" : "#555555";

  return (
    <section
      ref={sectionRef}
      className="themed-section relative overflow-hidden py-24 md:py-32"
    >
      <div className="absolute inset-0 section-bg" />

      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(ellipse at 50% 50%, rgba(${ORANGE_RGB},0.05) 0%, transparent 60%)`,
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1100px] px-[5%] text-center md:px-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          <span
            className="mb-7 inline-block text-[0.62rem] font-black uppercase tracking-[0.34em]"
            style={{ color: ORANGE }}
          >
            — Perché questo Master
          </span>

          <p
            className="font-black leading-[1.05] tracking-[-0.022em]"
            style={{
              fontSize: "clamp(1.6rem, 3.6vw, 2.8rem)",
              color: th,
            }}
          >
            <span style={{ color: ORANGE }}>&ldquo;</span>
            {content.hook}
            <span style={{ color: ORANGE }}>&rdquo;</span>
          </p>

          <p
            className="mx-auto mt-9 max-w-2xl text-[1rem] leading-[1.7] md:text-[1.05rem]"
            style={{ color: tb }}
          >
            {content.whatYouLearn}
          </p>
        </motion.div>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────
   CURRICULUM — Modules
─────────────────────────────────────────────────────────────── */
function CurriculumSection({
  content,
  isDark,
}: {
  content: MasterclassContent;
  isDark: boolean;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-80px" });

  const th = isDark ? "#f5f5fa" : "#0a0a1a";
  const tb = isDark ? "rgba(180,180,200,0.65)" : "#555555";
  const ts = isDark ? "rgba(120,120,140,0.5)" : "#888888";
  const borderSubtle = isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.08)";
  const cardBg = isDark ? "rgba(6,6,16,0.55)" : "rgba(250,250,252,0.7)";
  const numFaint = isDark
    ? `rgba(${ORANGE_RGB},0.18)`
    : `rgba(${ORANGE_RGB},0.32)`;

  return (
    <section
      ref={sectionRef}
      className="themed-section relative overflow-hidden py-24 md:py-32"
    >
      <div className="absolute inset-0 section-bg-alt" />

      <div className="relative z-10 mx-auto max-w-[1440px] px-[5%] md:px-10">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="mb-12 md:mb-16"
        >
          <motion.div
            variants={fadeUp}
            className="mb-5 flex items-center gap-3"
          >
            <div
              className="h-px w-8"
              style={{ background: `rgba(${ORANGE_RGB},0.55)` }}
            />
            <span
              className="text-[0.7rem] font-black uppercase tracking-[0.34em]"
              style={{ color: ORANGE }}
            >
              — Il Programma
            </span>
          </motion.div>

          <motion.h2
            variants={fadeUp}
            className="max-w-3xl font-black leading-[1.02] tracking-[-0.025em]"
            style={{
              fontSize: "clamp(2rem, 4.6vw, 3.6rem)",
              color: th,
            }}
          >
            {content.modules.length} moduli.
            <br />
            <span className="gradient-text">Una giornata di profondità.</span>
          </motion.h2>

          <motion.p
            variants={fadeUp}
            className="mt-5 max-w-2xl text-[1rem] leading-[1.7]"
            style={{ color: tb }}
          >
            Ogni modulo è progettato per essere applicabile dal lunedì
            successivo. Niente filler — solo contenuto operativo.
          </motion.p>
        </motion.div>

        <div className="flex flex-col gap-4 md:gap-5">
          {content.modules.map((m, i) => (
            <motion.div
              key={m.num}
              initial={{ opacity: 0, y: 24 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{
                duration: 0.6,
                delay: 0.1 + i * 0.06,
                ease: [0.25, 0.46, 0.45, 0.94],
              }}
              className="group relative overflow-hidden"
              style={{
                background: cardBg,
                border: `1px solid ${borderSubtle}`,
                backdropFilter: "blur(2px)",
              }}
            >
              <div
                className="h-[2px] w-full"
                style={{
                  background: `linear-gradient(90deg, ${ORANGE}, rgba(${ORANGE_RGB},0.05))`,
                }}
              />

              <div className="grid grid-cols-[auto_1fr] gap-5 px-6 py-7 md:gap-10 md:px-10 md:py-9">
                <div className="flex flex-col items-start">
                  <span
                    className="font-black leading-[0.85] tabular-nums tracking-[-0.04em]"
                    style={{
                      fontSize: "clamp(2.6rem, 5.2vw, 4.4rem)",
                      color: numFaint,
                    }}
                  >
                    {m.num}
                  </span>
                  <span
                    className="mt-1 text-[0.6rem] font-black uppercase tracking-[0.32em]"
                    style={{ color: ts }}
                  >
                    Modulo
                  </span>
                </div>
                <div className="min-w-0">
                  <h3
                    className="font-black leading-[1.1] tracking-[-0.02em]"
                    style={{
                      fontSize: "clamp(1.15rem, 2.2vw, 1.6rem)",
                      color: th,
                    }}
                  >
                    {m.title}
                  </h3>
                  <p
                    className="mt-3 max-w-[64ch] text-[0.95rem] leading-[1.65]"
                    style={{ color: tb }}
                  >
                    {m.body}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────
   OUTCOMES — what you'll be able to do
─────────────────────────────────────────────────────────────── */
function OutcomesSection({
  content,
  isDark,
}: {
  content: MasterclassContent;
  isDark: boolean;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-80px" });

  const th = isDark ? "#f5f5fa" : "#0a0a1a";
  const tb = isDark ? "rgba(180,180,200,0.65)" : "#555555";
  const borderSubtle = isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.08)";

  return (
    <section
      ref={sectionRef}
      className="themed-section relative overflow-hidden py-20 md:py-28"
    >
      <div className="absolute inset-0 section-bg" />

      <div className="relative z-10 mx-auto max-w-[1440px] px-[5%] md:px-10">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="mb-10"
        >
          <motion.div
            variants={fadeUp}
            className="mb-5 flex items-center gap-3"
          >
            <div
              className="h-px w-8"
              style={{ background: `rgba(${ORANGE_RGB},0.55)` }}
            />
            <span
              className="text-[0.7rem] font-black uppercase tracking-[0.34em]"
              style={{ color: ORANGE }}
            >
              — Cosa porti a casa
            </span>
          </motion.div>

          <motion.h2
            variants={fadeUp}
            className="max-w-3xl font-black leading-[1.02] tracking-[-0.025em]"
            style={{
              fontSize: "clamp(1.8rem, 4vw, 3rem)",
              color: th,
            }}
          >
            Il giorno dopo, sei un coach diverso.
          </motion.h2>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="grid gap-3 md:grid-cols-2"
        >
          {content.outcomes.map((o, i) => (
            <motion.div
              key={i}
              variants={fadeUp}
              className="flex items-start gap-4 px-5 py-4 md:px-6 md:py-5"
              style={{
                background: isDark
                  ? "rgba(255,255,255,0.025)"
                  : "rgba(0,0,0,0.02)",
                border: `1px solid ${borderSubtle}`,
              }}
            >
              <div
                className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center"
                style={{
                  background: `rgba(${ORANGE_RGB},0.12)`,
                  border: `1.5px solid rgba(${ORANGE_RGB},0.45)`,
                }}
              >
                <svg
                  viewBox="0 0 16 16"
                  width="11"
                  height="11"
                  fill="none"
                  aria-hidden
                >
                  <path
                    d="M13.5 4.5L6 12L2.5 8.5"
                    stroke={ORANGE}
                    strokeWidth={2.2}
                    strokeLinecap="square"
                  />
                </svg>
              </div>
              <p
                className="text-[0.95rem] font-semibold leading-[1.5]"
                style={{ color: th }}
              >
                {o}
              </p>
              <span className="ml-auto" style={{ color: tb }} />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────
   AUDIENCE — for who / not for
─────────────────────────────────────────────────────────────── */
function AudienceSection({
  content,
  isDark,
}: {
  content: MasterclassContent;
  isDark: boolean;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-80px" });

  const th = isDark ? "#f5f5fa" : "#0a0a1a";
  const tb = isDark ? "rgba(180,180,200,0.65)" : "#555555";
  const ts = isDark ? "rgba(120,120,140,0.5)" : "#888888";
  const borderSubtle = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";

  return (
    <section
      ref={sectionRef}
      className="themed-section relative overflow-hidden py-20 md:py-28"
    >
      <div className="absolute inset-0 section-bg-alt" />

      <div className="relative z-10 mx-auto max-w-[1440px] px-[5%] md:px-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="mb-10"
        >
          <span
            className="mb-5 inline-block text-[0.7rem] font-black uppercase tracking-[0.34em]"
            style={{ color: ORANGE }}
          >
            — Per chi è (e per chi no)
          </span>
          <h2
            className="max-w-3xl font-black leading-[1.02] tracking-[-0.025em]"
            style={{
              fontSize: "clamp(1.8rem, 4vw, 3rem)",
              color: th,
            }}
          >
            Sii onesto con te stesso prima di iscriverti.
          </h2>
        </motion.div>

        <div className="grid gap-5 md:grid-cols-2">
          {/* For who */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="p-7 md:p-8"
            style={{
              background: isDark
                ? `linear-gradient(135deg, rgba(${ORANGE_RGB},0.07) 0%, rgba(6,6,16,0.85) 100%)`
                : `linear-gradient(135deg, rgba(${ORANGE_RGB},0.05) 0%, rgba(255,255,255,0.97) 100%)`,
              border: `1px solid rgba(${ORANGE_RGB},0.28)`,
            }}
          >
            <p
              className="mb-4 inline-flex items-center gap-2 text-[0.62rem] font-black uppercase tracking-[0.32em]"
              style={{ color: ORANGE }}
            >
              <span style={{ fontSize: "1rem" }}>✓</span>
              Questo Master fa per te
            </p>
            <ul className="space-y-3">
              {content.forWho.map((line, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span
                    className="mt-2 inline-block h-1.5 w-1.5 shrink-0"
                    style={{ background: ORANGE }}
                  />
                  <span
                    className="text-[0.95rem] leading-[1.6]"
                    style={{ color: th }}
                  >
                    {line}
                  </span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Not for */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="p-7 md:p-8"
            style={{
              background: isDark
                ? "rgba(6,6,16,0.55)"
                : "rgba(250,250,252,0.7)",
              border: `1px solid ${borderSubtle}`,
            }}
          >
            <p
              className="mb-4 inline-flex items-center gap-2 text-[0.62rem] font-black uppercase tracking-[0.32em]"
              style={{ color: ts }}
            >
              <span style={{ fontSize: "1rem" }}>✗</span>
              Non fa per te se
            </p>
            <ul className="space-y-3">
              {content.notFor.map((line, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span
                    className="mt-2 inline-block h-1.5 w-1.5 shrink-0"
                    style={{ background: ts }}
                  />
                  <span
                    className="text-[0.95rem] leading-[1.6]"
                    style={{ color: tb }}
                  >
                    {line}
                  </span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────
   VALUE STACK / INCLUDED + Pricing card
─────────────────────────────────────────────────────────────── */
function ValueStackSection({
  workshop,
  content,
  priceLabel,
  originalPriceLabel,
  promoName,
  isTbd,
  isDark,
  onBuy,
}: {
  workshop: Workshop;
  content: MasterclassContent;
  priceLabel: string | null;
  originalPriceLabel?: string | null;
  promoName?: string | null;
  isTbd: boolean;
  isDark: boolean;
  onBuy: () => void;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-80px" });

  const th = isDark ? "#f5f5fa" : "#0a0a1a";
  const ts = isDark ? "rgba(120,120,140,0.5)" : "#888888";
  const borderSubtle = isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.08)";

  return (
    <section
      ref={sectionRef}
      className="themed-section relative overflow-hidden py-24 md:py-32"
    >
      <div className="absolute inset-0 section-bg" />

      <div className="relative z-10 mx-auto max-w-[1440px] px-[5%] md:px-10">
        <div className="grid gap-8 md:gap-10 lg:grid-cols-[1.4fr_1fr]">
          {/* Included list */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7 }}
          >
            <span
              className="mb-5 inline-block text-[0.7rem] font-black uppercase tracking-[0.34em]"
              style={{ color: ORANGE }}
            >
              — Cosa è incluso
            </span>
            <h2
              className="font-black leading-[1.02] tracking-[-0.025em]"
              style={{
                fontSize: "clamp(1.8rem, 4vw, 3rem)",
                color: th,
              }}
            >
              Tutto quello che serve.
              <br />
              <span className="gradient-text">Niente di superfluo.</span>
            </h2>

            <ul className="mt-8 space-y-3">
              {content.included.map((line, i) => (
                <li
                  key={i}
                  className="flex items-start gap-4 px-5 py-4"
                  style={{
                    background: isDark
                      ? "rgba(255,255,255,0.025)"
                      : "rgba(0,0,0,0.02)",
                    border: `1px solid ${borderSubtle}`,
                  }}
                >
                  <span
                    className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center"
                    style={{ color: ORANGE }}
                  >
                    <svg
                      viewBox="0 0 16 16"
                      fill="none"
                      width="14"
                      height="14"
                      aria-hidden
                    >
                      <path
                        d="M13.5 4.5L6 12L2.5 8.5"
                        stroke="currentColor"
                        strokeWidth={2.2}
                        strokeLinecap="square"
                      />
                    </svg>
                  </span>
                  <span
                    className="text-[0.95rem] leading-[1.55]"
                    style={{ color: th }}
                  >
                    {line}
                  </span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Pricing card */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="self-start lg:sticky lg:top-28"
          >
            <div
              className="overflow-hidden"
              style={{
                background: isDark
                  ? `linear-gradient(135deg, rgba(${ORANGE_RGB},0.09) 0%, rgba(6,6,16,0.92) 80%)`
                  : `linear-gradient(135deg, rgba(${ORANGE_RGB},0.07) 0%, rgba(255,255,255,0.98) 80%)`,
                border: `1px solid rgba(${ORANGE_RGB},0.32)`,
                boxShadow: `0 0 60px rgba(${ORANGE_RGB},0.06)`,
              }}
            >
              <div
                className="h-[2px] w-full"
                style={{
                  background: `linear-gradient(90deg, ${ORANGE}, rgba(${ORANGE_RGB},0.05))`,
                }}
              />
              <div className="p-7 md:p-8">
                <p
                  className="text-[0.6rem] font-black uppercase tracking-[0.32em]"
                  style={{ color: ORANGE }}
                >
                  {isTbd ? "Edizione 2026/27 · TBD" : "Edizione 2026/27"}
                </p>
                <p
                  className="mt-2 text-[0.95rem] font-bold"
                  style={{ color: th }}
                >
                  {workshop.title}
                </p>

                <div className="mt-6">
                  <span
                    className="flex items-center gap-2 text-[0.6rem] font-black uppercase tracking-[0.32em]"
                    style={{ color: ts }}
                  >
                    {isTbd ? "Prezzo in definizione" : "Singolo masterclass"}
                    {promoName && (
                      <span
                        className="px-1.5 py-0.5 text-[0.5rem] font-black tracking-[0.18em]"
                        style={{ background: ORANGE, color: "#111" }}
                      >
                        {promoName}
                      </span>
                    )}
                  </span>
                  <div className="mt-2 flex items-baseline gap-2 flex-wrap">
                    {originalPriceLabel && (
                      <span
                        className="text-[1.4rem] md:text-[1.7rem] font-semibold leading-none tabular-nums line-through"
                        style={{ color: ts }}
                      >
                        {originalPriceLabel}
                      </span>
                    )}
                    <span
                      className="text-[clamp(2.4rem,5vw,3.4rem)] font-black leading-none tracking-[-0.025em] tabular-nums"
                      style={{ color: th }}
                    >
                      {priceLabel ?? "TBD"}
                    </span>
                    {!isTbd && (
                      <span
                        className="text-[0.7rem] font-bold uppercase tracking-[0.16em]"
                        style={{ color: ts }}
                      >
                        IVA incl.
                      </span>
                    )}
                  </div>
                </div>

                <button
                  onClick={onBuy}
                  className="mt-7 inline-flex w-full items-center justify-between gap-3 px-6 py-4 text-[0.78rem] font-black uppercase tracking-[0.16em] transition-all duration-200 hover:opacity-90"
                  style={{ background: ORANGE, color: "#111" }}
                >
                  <span>{isTbd ? "Lascia interesse" : "Riserva ora"}</span>
                  <span aria-hidden className="text-base">
                    →
                  </span>
                </button>

                <Link
                  href="/pack"
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 px-6 py-3 text-[0.7rem] font-bold uppercase tracking-[0.18em] transition-opacity hover:opacity-70"
                  style={{
                    color: th,
                    border: `1px solid ${borderSubtle}`,
                  }}
                >
                  <span>Includilo nel pack PRO/ELITE</span>
                </Link>

                <p
                  className="mt-5 text-[0.7rem] leading-[1.55]"
                  style={{ color: ts }}
                >
                  {isTbd
                    ? "Lasciando interesse hai priorità sull'edizione 2026/27 e ricevi date e prezzo prima del pubblico."
                    : "Posti limitati per garantire qualità formativa."}
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────
   FAQ
─────────────────────────────────────────────────────────────── */
function FaqAccordion({
  items,
  isDark,
}: {
  items: MasterclassFaq[];
  isDark: boolean;
}) {
  const [open, setOpen] = useState<number | null>(0);
  const th = isDark ? "#f5f5fa" : "#0a0a1a";
  const tb = isDark ? "rgba(180,180,200,0.65)" : "#555555";
  const ts = isDark ? "rgba(120,120,140,0.5)" : "#888888";
  const borderSubtle = isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.08)";

  return (
    <div className="flex flex-col">
      {items.map((it, i) => {
        const isOpen = open === i;
        return (
          <div key={i} style={{ borderBottom: `1px solid ${borderSubtle}` }}>
            <button
              onClick={() => setOpen(isOpen ? null : i)}
              className="flex w-full items-center justify-between gap-4 px-1 py-5 text-left transition-opacity hover:opacity-80 md:py-6"
            >
              <span
                className="text-[0.95rem] font-bold leading-tight md:text-[1.05rem]"
                style={{ color: th }}
              >
                {it.q}
              </span>
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center text-[1rem] font-black transition-transform duration-300"
                style={{
                  color: ORANGE,
                  border: `1.5px solid rgba(${ORANGE_RGB},0.4)`,
                  transform: isOpen ? "rotate(45deg)" : "rotate(0deg)",
                }}
                aria-hidden
              >
                +
              </span>
            </button>
            <motion.div
              initial={false}
              animate={{
                height: isOpen ? "auto" : 0,
                opacity: isOpen ? 1 : 0,
              }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              style={{ overflow: "hidden" }}
            >
              <p
                className="px-1 pb-6 text-[0.9rem] leading-[1.7] md:text-[0.95rem]"
                style={{ color: tb }}
              >
                {it.a}
              </p>
            </motion.div>
            <span style={{ display: "none" }}>{ts}</span>
          </div>
        );
      })}
    </div>
  );
}

function FaqSection({
  content,
  isDark,
}: {
  content: MasterclassContent;
  isDark: boolean;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-80px" });

  const th = isDark ? "#f5f5fa" : "#0a0a1a";
  const tb = isDark ? "rgba(180,180,200,0.65)" : "#555555";

  return (
    <section
      ref={sectionRef}
      className="themed-section relative overflow-hidden py-20 md:py-28"
    >
      <div className="absolute inset-0 section-bg-alt" />

      <div className="relative z-10 mx-auto max-w-[960px] px-[5%] md:px-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="mb-10"
        >
          <span
            className="mb-5 inline-block text-[0.7rem] font-black uppercase tracking-[0.34em]"
            style={{ color: ORANGE }}
          >
            — Domande frequenti
          </span>
          <h2
            className="font-black leading-[1.02] tracking-[-0.025em]"
            style={{
              fontSize: "clamp(1.8rem, 4vw, 3rem)",
              color: th,
            }}
          >
            Tutto quello che ti serve sapere.
          </h2>
          <p
            className="mt-4 text-[0.95rem] leading-[1.65]"
            style={{ color: tb }}
          >
            Non trovi risposta?{" "}
            <Link
              href="/account"
              className="underline"
              style={{ color: ORANGE }}
            >
              Scrivici
            </Link>{" "}
            — rispondiamo entro 24 ore.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.15 }}
        >
          <FaqAccordion items={content.faq} isDark={isDark} />
        </motion.div>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────
   FINAL CTA
─────────────────────────────────────────────────────────────── */
function FinalCTA({
  workshop,
  content,
  priceLabel,
  isTbd,
  isDark,
  onBuy,
}: {
  workshop: Workshop;
  content: MasterclassContent;
  priceLabel: string | null;
  isTbd: boolean;
  isDark: boolean;
  onBuy: () => void;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-80px" });

  const th = isDark ? "#f5f5fa" : "#0a0a1a";
  const tb = isDark ? "rgba(180,180,200,0.65)" : "#555555";
  const ts = isDark ? "rgba(120,120,140,0.5)" : "#888888";
  const borderSubtle = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";

  return (
    <section
      ref={sectionRef}
      className="themed-section relative overflow-hidden py-24 md:py-32"
    >
      <div className="absolute inset-0 section-bg" />

      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(ellipse at 50% 50%, rgba(${ORANGE_RGB},0.08) 0%, transparent 60%)`,
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1100px] px-[5%] text-center md:px-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
        >
          <span
            className="mb-6 inline-block text-[0.7rem] font-black uppercase tracking-[0.34em]"
            style={{ color: ORANGE }}
          >
            — {isTbd ? "Lista interesse" : "Riserva il tuo posto"}
          </span>

          <h2
            className="mx-auto max-w-[24ch] font-black leading-[0.98] tracking-[-0.025em]"
            style={{
              fontSize: "clamp(2rem, 5.4vw, 4rem)",
              color: th,
            }}
          >
            <span className="gradient-text">{content.finalHook}</span>
          </h2>

          <p
            className="mx-auto mt-6 max-w-2xl text-[1rem] leading-[1.7] md:text-[1.05rem]"
            style={{ color: tb }}
          >
            {isTbd
              ? "Lasciando interesse oggi, hai priorità non appena le date e il prezzo saranno confermati."
              : "I posti per i Master Lacertosus si esauriscono ogni anno con largo anticipo. Bloccare oggi ti garantisce il posto e il prezzo edizione 2026/27."}
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <button
              onClick={onBuy}
              className="inline-flex min-w-[280px] items-center justify-between gap-3 px-7 py-4 text-[0.78rem] font-black uppercase tracking-[0.16em] transition-all duration-200 hover:opacity-90"
              style={{ background: ORANGE, color: "#111" }}
            >
              <span>
                {isTbd
                  ? "Lascia il tuo interesse"
                  : `Riserva · ${priceLabel ?? ""}`}
              </span>
              <span aria-hidden className="text-base">
                →
              </span>
            </button>
            <Link
              href="/pack"
              className="inline-flex items-center justify-center gap-2 px-6 py-4 text-[0.74rem] font-bold uppercase tracking-[0.18em] transition-opacity hover:opacity-70"
              style={{
                color: th,
                border: `1px solid ${borderSubtle}`,
              }}
            >
              <span>Vai ai pack PRO/ELITE</span>
            </Link>
          </div>

          <p
            className="mt-6 text-[0.7rem] font-semibold tracking-[0.04em]"
            style={{ color: ts }}
          >
            Edizione 2026/27 · {workshop.duration} · 100% in presenza
          </p>
        </motion.div>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────
   STICKY BOTTOM BAR
─────────────────────────────────────────────────────────────── */
function StickyBottomBar({
  workshop,
  priceLabel,
  originalPriceLabel,
  isTbd,
  visible,
  onBuy,
}: {
  workshop: Workshop;
  priceLabel: string | null;
  originalPriceLabel?: string | null;
  isTbd: boolean;
  visible: boolean;
  onBuy: () => void;
}) {
  return (
    <motion.div
      initial={{ y: 100 }}
      animate={{ y: visible ? 0 : 100 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="fixed inset-x-0 bottom-0 z-40 px-3 pb-3 md:px-5 md:pb-5"
      aria-hidden={!visible}
      style={{ pointerEvents: visible ? "auto" : "none" }}
    >
      <div
        className="mx-auto flex max-w-[1080px] items-center justify-between gap-3 px-4 py-3 md:px-6"
        style={{
          background: "rgba(10,10,20,0.92)",
          border: `1px solid rgba(${ORANGE_RGB},0.28)`,
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          boxShadow: "0 20px 60px rgba(0,0,0,0.45)",
        }}
      >
        <div className="min-w-0 flex flex-col">
          <span
            className="text-[0.55rem] font-bold uppercase tracking-[0.18em]"
            style={{ color: "rgba(255,255,255,0.55)" }}
          >
            Masterclass
          </span>
          <span
            className="truncate text-[0.95rem] font-black leading-tight md:text-[1.05rem]"
            style={{ color: "#fff" }}
          >
            {workshop.title}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span className="hidden items-baseline gap-2 sm:flex">
            {originalPriceLabel && (
              <span
                className="text-[0.8rem] font-semibold tabular-nums line-through"
                style={{ color: "rgba(255,255,255,0.5)" }}
              >
                {originalPriceLabel}
              </span>
            )}
            <span
              className="text-[1rem] font-black tabular-nums"
              style={{ color: "#fff" }}
            >
              {priceLabel ?? "TBD"}
            </span>
          </span>
          <button
            onClick={onBuy}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-[0.7rem] font-black uppercase tracking-[0.14em] transition-opacity hover:opacity-90 sm:px-5 sm:py-3"
            style={{ background: ORANGE, color: "#111" }}
          >
            <span>{isTbd ? "Interesse" : "Acquista"}</span>
            <span aria-hidden>→</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
}

/* ──────────────────────────────────────────────────────────────
   OTHER MASTERCLASS
─────────────────────────────────────────────────────────────── */
function OtherMasterclass({
  others,
  isDark,
}: {
  others: Workshop[];
  isDark: boolean;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-80px" });

  const th = isDark ? "#f5f5fa" : "#0a0a1a";
  const tb = isDark ? "rgba(180,180,200,0.65)" : "#555555";
  const ts = isDark ? "rgba(120,120,140,0.5)" : "#888888";
  const borderSubtle = isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.08)";
  const cardBg = isDark ? "rgba(6,6,16,0.55)" : "rgba(250,250,252,0.7)";

  // Niente "altri masterclass" da mostrare (es. unica International) → sezione omessa.
  if (others.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      className="themed-section relative overflow-hidden py-20 md:py-24"
    >
      <div className="absolute inset-0 section-bg-alt" />

      <div className="relative z-10 mx-auto max-w-[1440px] px-[5%] md:px-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="mb-8 flex items-end justify-between gap-3"
        >
          <div>
            <span
              className="mb-3 inline-block text-[0.7rem] font-black uppercase tracking-[0.34em]"
              style={{ color: ORANGE }}
            >
              — Altri Masterclass
            </span>
            <h2
              className="font-black leading-[1.02] tracking-[-0.02em]"
              style={{
                fontSize: "clamp(1.4rem, 3vw, 2.2rem)",
                color: th,
              }}
            >
              Esplora gli altri 7 Master.
            </h2>
          </div>
          <Link
            href="/masterclass"
            className="hidden whitespace-nowrap text-[0.7rem] font-bold uppercase tracking-[0.18em] transition-opacity hover:opacity-70 md:inline"
            style={{ color: ORANGE }}
          >
            Tutti i Master →
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {others.slice(0, 6).map((w, i) => {
            const c = CONTENT[w.slug];
            return (
              <motion.div
                key={w.slug}
                initial={{ opacity: 0, y: 18 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: 0.05 + i * 0.05 }}
              >
                <Link href={`/masterclass/${w.slug}`} className="group block">
                  <div
                    className="overflow-hidden p-6 transition-all duration-300 group-hover:-translate-y-[2px]"
                    style={{
                      background: cardBg,
                      border: `1px solid ${borderSubtle}`,
                    }}
                  >
                    <div
                      className="mb-4 -mx-6 -mt-6 h-[2px] w-[calc(100%+3rem)]"
                      style={{
                        background: `linear-gradient(90deg, ${ORANGE}, rgba(${ORANGE_RGB},0.05))`,
                      }}
                    />
                    <span
                      className="mb-3 inline-block text-[0.6rem] font-black uppercase tracking-[0.28em]"
                      style={{ color: ORANGE }}
                    >
                      {c?.domain ?? "Master"}
                    </span>
                    <h3
                      className="mb-2 text-[1.05rem] font-black leading-tight tracking-[-0.01em] transition-colors group-hover:text-[#F09226]"
                      style={{ color: th }}
                    >
                      {w.title}
                    </h3>
                    <p
                      className="mb-4 text-[0.85rem] leading-[1.55]"
                      style={{ color: tb }}
                    >
                      {c?.trainerHeadline ?? w.trainerLabel}
                    </p>
                    <div className="flex items-center justify-between">
                      <span
                        className="text-[0.62rem] font-bold uppercase tracking-[0.2em]"
                        style={{ color: ts }}
                      >
                        {w.duration}
                      </span>
                      <span
                        className="text-[0.85rem] font-black"
                        style={{ color: ORANGE }}
                      >
                        →
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────
   ENTRY
─────────────────────────────────────────────────────────────── */
interface WorkshopDetailProps {
  workshop: Workshop;
  otherWorkshops: Workshop[];
}

export function WorkshopDetail({
  workshop,
  otherWorkshops,
}: WorkshopDetailProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const product = getMasterclassProducts().find(
    (p) => p.workshopSlug === workshop.slug,
  );
  const isTbd = workshop.tbd || !product || product.priceCents === 0;

  // Promo automatica attiva sulla masterclass → prezzo barrato + badge,
  // coerente con pack e FIPE. Hook chiamato sempre (slug vuoto = nessuna promo).
  const promo = usePromoForSlug(product?.slug ?? "");
  const pricing =
    !isTbd && product && promo
      ? computePromoPricing(promo, product.priceCents)
      : null;
  const hasDiscount = !!pricing && pricing.discount > 0;

  const priceLabel =
    !isTbd && product
      ? formatPriceClean(hasDiscount ? pricing!.final : product.priceCents)
      : null;
  const originalPriceLabel =
    hasDiscount && pricing ? formatPriceClean(pricing.original) : null;
  const promoName = hasDiscount ? (promo?.name ?? null) : null;
  const promoEndsAt = hasDiscount ? (promo?.ends_at ?? null) : null;

  const content = CONTENT[workshop.slug] ?? {
    domain: "Masterclass",
    hook: workshop.focus,
    trainerHeadline: workshop.trainerLabel,
    trainerPitch: workshop.focus,
    whatYouLearn: workshop.focus,
    modules: [],
    outcomes: [],
    forWho: [],
    notFor: [],
    included: [],
    faq: [],
    finalHook: workshop.title,
  };

  const scrolled = useScrolledPast(680);

  async function handleBuy() {
    if (isTbd || !product) {
      window.location.href = `/account?intent=${encodeURIComponent(workshop.slug)}`;
      return;
    }
    const { createClient } = await import("@/lib/supabase/client");
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const dest = `/checkout?pack=${product.slug}`;
    if (!user) {
      localStorage.setItem("pending_checkout", dest);
      window.location.href = `/auth/register?next=${encodeURIComponent(dest)}`;
      return;
    }
    window.location.href = dest;
  }

  return (
    <>
      <HeroSection
        workshop={workshop}
        content={content}
        priceLabel={priceLabel}
        originalPriceLabel={originalPriceLabel}
        promoName={promoName}
        promoEndsAt={promoEndsAt}
        isTbd={isTbd}
        onBuy={handleBuy}
      />

      <TrainerSpotlight workshop={workshop} content={content} isDark={isDark} />

      <HookSection content={content} isDark={isDark} />

      {content.modules.length > 0 && (
        <CurriculumSection content={content} isDark={isDark} />
      )}

      {content.outcomes.length > 0 && (
        <OutcomesSection content={content} isDark={isDark} />
      )}

      {content.forWho.length > 0 && content.notFor.length > 0 && (
        <AudienceSection content={content} isDark={isDark} />
      )}

      <ValueStackSection
        workshop={workshop}
        content={content}
        priceLabel={priceLabel}
        originalPriceLabel={originalPriceLabel}
        promoName={promoName}
        isTbd={isTbd}
        isDark={isDark}
        onBuy={handleBuy}
      />

      {content.faq.length > 0 && (
        <FaqSection content={content} isDark={isDark} />
      )}

      <FinalCTA
        workshop={workshop}
        content={content}
        priceLabel={priceLabel}
        isTbd={isTbd}
        isDark={isDark}
        onBuy={handleBuy}
      />

      <OtherMasterclass others={otherWorkshops} isDark={isDark} />

      <StickyBottomBar
        workshop={workshop}
        priceLabel={priceLabel}
        originalPriceLabel={originalPriceLabel}
        isTbd={isTbd}
        visible={scrolled}
        onBuy={handleBuy}
      />
    </>
  );
}
