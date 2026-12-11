"use client";

import type { ReactNode } from "react";
import { smoothScrollTo } from "@/lib/scroll";

/** Where a section's content should land: sticky nav height + breathing room. */
const CONTENT_TOP = 100;

/** In-page anchor that scrolls through Lenis (native hash jumps bypass it). */
export function HashLink({
  href,
  className,
  children,
}: {
  href: `#${string}`;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      className={className}
      onClick={(e) => {
        const target = document.querySelector<HTMLElement>(href);
        if (!target) return;
        e.preventDefault();
        // Land on the section's content (skip its top padding) just under the
        // sticky nav. Lenis already subtracts scroll-margin-top, so add it back.
        const style = getComputedStyle(target);
        const pad = parseFloat(style.paddingTop) || 0;
        const margin = parseFloat(style.scrollMarginTop) || 0;
        smoothScrollTo(target, { offset: pad + margin - CONTENT_TOP });
        history.replaceState(null, "", href);
      }}
    >
      {children}
    </a>
  );
}

/** Freeze page scroll (Lenis + native) while an overlay is open. */
export function lockPageScroll(): () => void {
  const prev = document.body.style.overflow;
  document.body.style.overflow = "hidden";
  window.__lenis?.stop();
  return () => {
    document.body.style.overflow = prev;
    window.__lenis?.start();
  };
}
