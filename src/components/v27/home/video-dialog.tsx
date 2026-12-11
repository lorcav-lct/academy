"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Play, X } from "lucide-react";
import { buttonClass } from "../ui";
import { lockPageScroll } from "../scroll";

// Loaded on first open only: keeps Mux out of the home's initial bundle.
const VideoBlockMux = dynamic(
  () =>
    import("@/components/shared/video-block-mux").then((m) => m.VideoBlockMux),
  { ssr: false },
);

const MUX_PLAYBACK_ID = "czjfcHxFBiCTiw8gH9nw8Cx7fU02XPsRIgG6P4j00012cE";

/** "Watch the presentation" button opening the vertical Mux video in a modal. */
export function VideoDialog({ label }: { label: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    ref.current?.showModal();
    return lockPageScroll();
  }, [open]);

  const close = () => ref.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={buttonClass("ink")}
      >
        <Play size={16} strokeWidth={0} fill="currentColor" /> {label}
      </button>
      {open && (
        <dialog
          ref={ref}
          aria-label={label}
          onClick={(e) => e.target === ref.current && close()}
          onClose={() => setOpen(false)}
          className="m-auto w-[min(420px,100%_-_32px)] overflow-visible bg-transparent p-0 backdrop:bg-black/80 backdrop:backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={close}
            aria-label="Chiudi video"
            className="absolute -top-12 right-0 grid h-10 w-10 place-items-center rounded-xl bg-white text-v27-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-v27-orange"
          >
            <X size={18} strokeWidth={2.25} />
          </button>
          <VideoBlockMux
            playbackId={MUX_PLAYBACK_ID}
            isDark
            borderColor="transparent"
            className="overflow-hidden rounded-v27-card"
            videoTitle="Lacertosus Academy — Presentazione"
          />
        </dialog>
      )}
    </>
  );
}
