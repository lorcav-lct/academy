"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Delay between accordions that reach the trigger line in the same frame. */
const STAGGER_MS = 280;
/** Trigger line, as a fraction of the viewport height from the top. */
const LINE = 0.62;

/**
 * Syncs each direct-child <details> with the scroll position: it opens when
 * its top rises above ~62% of the viewport and closes again when, scrolling
 * back up, its top drops below that line. Both changes happen below the
 * panel's own top, so nothing above the reader shifts. Panels that scrolled
 * past the top of the viewport stay as they are.
 */
export function ScrollOpen({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const items = Array.from(
      root.querySelectorAll<HTMLDetailsElement>(":scope > details"),
    );
    const pending = new Map<HTMLDetailsElement, number>();
    let queued = 0;
    let lastQueue = 0;

    const cancel = (el: HTMLDetailsElement) => {
      const timer = pending.get(el);
      if (timer !== undefined) {
        clearTimeout(timer);
        pending.delete(el);
      }
    };
    const aboveLine = (el: HTMLDetailsElement) =>
      el.getBoundingClientRect().top < window.innerHeight * LINE;

    const io = new IntersectionObserver(
      (entries) => {
        const now = performance.now();
        if (now - lastQueue > STAGGER_MS) queued = 0;
        entries
          .sort(
            (a, b) =>
              items.indexOf(a.target as HTMLDetailsElement) -
              items.indexOf(b.target as HTMLDetailsElement),
          )
          .forEach((e) => {
            const el = e.target as HTMLDetailsElement;
            const line = e.rootBounds?.bottom ?? window.innerHeight * LINE;

            if (e.isIntersecting) {
              if (el.open || pending.has(el)) return;
              pending.set(
                el,
                window.setTimeout(() => {
                  pending.delete(el);
                  // An earlier panel may have pushed this one below the line.
                  if (aboveLine(el)) el.open = true;
                }, queued * STAGGER_MS),
              );
              queued += 1;
              lastQueue = now;
            } else if (e.boundingClientRect.top >= line) {
              // Scrolled back up: the panel is below the line again.
              cancel(el);
              el.open = false;
            }
          });
      },
      { rootMargin: `0px 0px -${Math.round((1 - LINE) * 100)}% 0px` },
    );

    items.forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      pending.forEach((timer) => clearTimeout(timer));
    };
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
