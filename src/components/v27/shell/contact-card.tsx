"use client";

import { useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Transition,
} from "framer-motion";
import { ChevronUp, MessageCircle, Phone, X } from "lucide-react";
import {
  DEFAULT_MSG,
  PHONE_HREF,
  PHONE_NUMBER,
  WHATSAPP_NUMBER,
  WhatsAppGlyph,
} from "@/components/layout/whatsapp-float";
import { cohortName, EDITION } from "@/lib/constants/edition";
import { cn } from "@/lib/utils";
import { buttonClass } from "../ui";
import s from "../v27.module.css";

const TOPICS = [
  "Info sui Pack",
  cohortName(EDITION),
  "Masterclass",
  "Test d'ingresso",
];

/** "+393487758065" → "+39 348 775 8065" */
const PHONE_LABEL = PHONE_NUMBER.replace(
  /^(\+\d{2})(\d{3})(\d{3})(\d+)$/,
  "$1 $2 $3 $4",
);

const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-v27-orange";

/**
 * v27 floating contact CTA: a compact card that morphs (shared layout) into a
 * contact panel with topic chips → WhatsApp prefilled, or a direct call.
 */
export function ContactCard() {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);
  const [topic, setTopic] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const firstChipRef = useRef<HTMLButtonElement>(null);
  // The trigger is unmounted while open: refocus it once it is back.
  const restoreFocus = useRef(false);
  const close = () => {
    restoreFocus.current = true;
    setOpen(false);
  };

  useEffect(() => {
    if (open || !restoreFocus.current) return;
    restoreFocus.current = false;
    triggerRef.current?.focus();
  }, [open]);
  const panelId = useId();

  const spring: Transition = reduce
    ? { duration: 0 }
    : { type: "spring", stiffness: 420, damping: 36, mass: 0.9 };

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => firstChipRef.current?.focus(), 180);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      close();
    };
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  // Close on route change.
  useEffect(() => setOpen(false), [pathname]);

  // Enter once the visitor starts scrolling: keeps the hero CTAs uncovered.
  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > 240);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const visible = shown || open;

  const message = `${DEFAULT_MSG}${topic ?? ""}`;
  const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

  return (
    <motion.div
      ref={rootRef}
      initial={false}
      animate={visible ? { y: 0, opacity: 1 } : { y: 32, opacity: 0 }}
      transition={spring}
      inert={!visible}
      className="fixed bottom-4 right-4 z-40 flex justify-end sm:bottom-6 sm:right-6"
    >
      <motion.div
        layout
        transition={spring}
        style={{ borderRadius: 24 }}
        className={cn(
          "overflow-hidden bg-white text-v27-ink shadow-[0_0_0_1px_#e5e5ea,0_24px_48px_-16px_rgb(0_0_0/0.3)]",
          open && "w-[min(360px,calc(100vw-32px))]",
        )}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {open ? (
            <motion.div
              key="panel"
              id={panelId}
              role="region"
              aria-label="Contatta l'Academy"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={
                reduce ? { duration: 0 } : { duration: 0.22, delay: 0.06 }
              }
            >
              <div
                className={cn(
                  "flex items-start gap-3 bg-v27-ink px-5 pb-5 pt-4 text-white",
                )}
              >
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 text-xs text-white/70">
                    <span
                      className="size-2 rounded-full bg-[#25d366]"
                      aria-hidden
                    />
                    Lacertosus Academy
                  </p>
                  <p className="mt-1.5 font-grotesk text-[22px] font-semibold leading-tight tracking-[-0.02em]">
                    Come possiamo aiutarti?
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    close();
                  }}
                  aria-label="Chiudi contatti"
                  className={cn(
                    FOCUS,
                    "grid h-9 w-9 flex-none place-items-center rounded-full bg-white/10 transition hover:bg-white/20",
                  )}
                >
                  <X size={18} strokeWidth={2.25} />
                </button>
              </div>

              <div className="grid gap-4 p-5">
                <fieldset>
                  <legend className="mb-2.5 text-xs font-medium text-v27-muted">
                    Scegli un argomento
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {TOPICS.map((t, i) => (
                      <motion.button
                        key={t}
                        ref={i === 0 ? firstChipRef : undefined}
                        type="button"
                        aria-pressed={topic === t}
                        onClick={() =>
                          setTopic((cur) => (cur === t ? null : t))
                        }
                        initial={reduce ? false : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={
                          reduce ? { duration: 0 } : { delay: 0.1 + i * 0.04 }
                        }
                        className={cn(
                          FOCUS,
                          "rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors",
                          topic === t
                            ? "bg-v27-ink text-white"
                            : "bg-v27-canvas hover:bg-v27-peach",
                        )}
                      >
                        {t}
                      </motion.button>
                    ))}
                  </div>
                </fieldset>

                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClass("orange", "w-full")}
                >
                  <WhatsAppGlyph size={20} />
                  Scrivici su WhatsApp
                </a>
                <a
                  href={PHONE_HREF}
                  className={cn(
                    FOCUS,
                    "group flex items-center gap-3 rounded-v27-tile px-1 py-1 transition-colors",
                  )}
                >
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-v27-peach text-v27-orange-ink transition-transform group-hover:-rotate-12">
                    <Phone size={18} strokeWidth={2.25} />
                  </span>
                  <span className="text-sm leading-tight">
                    <span className="block text-xs text-v27-muted">
                      Preferisci parlare?
                    </span>
                    <b className="font-semibold group-hover:underline">
                      Chiama {PHONE_LABEL}
                    </b>
                  </span>
                </a>
              </div>
            </motion.div>
          ) : (
            <motion.button
              key="trigger"
              ref={triggerRef}
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={false}
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={reduce ? { duration: 0 } : { duration: 0.18 }}
              className={cn(
                FOCUS,
                "group flex items-center gap-3 p-2 pr-2 sm:pr-4",
              )}
            >
              <span
                className={cn(
                  s.lensOrange,
                  "relative grid h-12 w-12 place-items-center rounded-[16px] bg-v27-orange text-v27-ink",
                )}
              >
                <MessageCircle
                  size={22}
                  strokeWidth={2.25}
                  className="transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110"
                />
                <span
                  aria-hidden
                  className="absolute -right-0.5 -top-0.5 flex size-3"
                >
                  <span className="absolute inset-0 rounded-full bg-[#25d366] opacity-70 motion-safe:animate-ping" />
                  <span className="relative size-3 rounded-full border-2 border-white bg-[#25d366]" />
                </span>
              </span>
              <span className="hidden text-left sm:block">
                <b className="block text-sm font-semibold">Parla con noi</b>
                <small className="block text-xs text-v27-muted">
                  WhatsApp o telefono
                </small>
              </span>
              <span className="sr-only sm:hidden">Contattaci</span>
              <ChevronUp
                size={18}
                strokeWidth={2.25}
                className="hidden text-v27-muted transition-transform group-hover:-translate-y-0.5 sm:block"
              />
            </motion.button>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
