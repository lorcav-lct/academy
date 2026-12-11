"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import MuxPlayer, {
  type MuxPlayerCSSProperties,
  type MuxPlayerRefAttributes,
} from "@mux/mux-player-react";
import { useReducedMotion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import type { StudentStory } from "@/lib/constants/student-stories";
import { cn } from "@/lib/utils";
import { lockPageScroll } from "../scroll";

const PLAYER_STYLE: MuxPlayerCSSProperties = {
  "--controls": "none",
  "--media-object-fit": "cover",
  width: "100%",
  height: "100%",
};

const ICON_BTN =
  "grid h-10 w-10 place-items-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-v27-orange";

const SWIPE_PX = 50;

/** Fullscreen, social-style viewer for vertical student videos. */
export function StoriesViewer({
  stories,
  startIndex,
  onClose,
}: {
  stories: StudentStory[];
  startIndex: number;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const playerRef = useRef<MuxPlayerRefAttributes>(null);
  const swipeX = useRef<number | null>(null);
  // Set when a pointer drag was a swipe, so the click it ends with is ignored.
  const swiped = useRef(false);
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(startIndex);
  const [progress, setProgress] = useState(0);
  const [muted, setMuted] = useState(false);
  const [paused, setPaused] = useState(false);

  const story = stories[index];
  const last = stories.length - 1;

  const go = useCallback(
    (dir: 1 | -1) => {
      setIndex((i) => Math.min(last, Math.max(0, i + dir)));
      setProgress(0);
      setPaused(false);
    },
    [last],
  );

  useEffect(() => {
    dialogRef.current?.showModal();
    return lockPageScroll();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [go]);

  const togglePause = () => {
    const player = playerRef.current;
    if (!player) return;
    if (player.paused) {
      void player.play();
      setPaused(false);
    } else {
      player.pause();
      setPaused(true);
    }
  };

  const onEnded = () => {
    // Reduced motion: never jump to the next video on our own.
    if (!reduceMotion && index < last) go(1);
    else setPaused(true);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-label={`Storia di ${story.name}`}
      onClose={onClose}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-0 backdrop:bg-black/90 backdrop:backdrop-blur-md"
    >
      <div className="flex h-full items-center justify-center gap-6 p-0 sm:p-6">
        <button
          type="button"
          onClick={() => go(-1)}
          disabled={index === 0}
          aria-label="Storia precedente"
          className={cn(
            ICON_BTN,
            "hidden h-12 w-12 disabled:opacity-30 sm:grid",
          )}
        >
          <ChevronLeft size={22} strokeWidth={2.25} />
        </button>

        <div
          className="relative h-full w-full touch-pan-y select-none overflow-hidden bg-black sm:aspect-[9/16] sm:h-[min(92dvh,860px)] sm:w-auto sm:rounded-v27-card"
          onPointerDown={(e) => {
            swipeX.current = e.clientX;
            swiped.current = false;
          }}
          onPointerUp={(e) => {
            if (swipeX.current === null) return;
            const dx = e.clientX - swipeX.current;
            swipeX.current = null;
            if (Math.abs(dx) > SWIPE_PX) {
              swiped.current = true;
              go(dx < 0 ? 1 : -1);
            }
          }}
        >
          <MuxPlayer
            key={story.id}
            ref={playerRef}
            playbackId={story.muxPlaybackId}
            streamType="on-demand"
            autoPlay="any"
            muted={muted}
            playsInline
            nohotkeys
            metadata={{ video_title: `Storia studente — ${story.name}` }}
            onTimeUpdate={(e) => {
              const el = e.target as HTMLMediaElement;
              if (el.duration) setProgress(el.currentTime / el.duration);
            }}
            onEnded={onEnded}
            style={PLAYER_STYLE}
          />

          {/* Tap zones: left = previous, right = next (Stories convention). */}
          <button
            type="button"
            onClick={() => !swiped.current && go(-1)}
            aria-label="Storia precedente"
            className="absolute inset-y-24 left-0 w-1/3 rounded-v27-card focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
          />
          <button
            type="button"
            onClick={() => !swiped.current && go(1)}
            aria-label="Storia successiva"
            className="absolute inset-y-24 right-0 w-1/3 rounded-v27-card focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
          />

          <div className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-black/60 to-transparent px-3 pb-10 pt-3">
            <div className="flex gap-1" aria-hidden>
              {stories.map((st, i) => (
                <span
                  key={st.id}
                  className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/30"
                >
                  <span
                    className="block h-full bg-white"
                    style={{
                      width: `${i < index ? 100 : i === index ? progress * 100 : 0}%`,
                    }}
                  />
                </span>
              ))}
            </div>
            <div className="pointer-events-auto mt-3 flex items-center gap-3 text-white">
              <span className="grid h-9 w-9 flex-none place-items-center rounded-full bg-v27-orange font-grotesk text-sm font-semibold text-v27-ink">
                {story.name.charAt(0)}
              </span>
              <span className="min-w-0 flex-1 leading-tight">
                <b className="block truncate text-sm font-semibold">
                  {story.name}
                </b>
                <span className="block truncate text-xs text-white/75">
                  {story.role}
                </span>
              </span>
              <button
                type="button"
                onClick={togglePause}
                aria-label={paused ? "Riproduci" : "Pausa"}
                className={ICON_BTN}
              >
                {paused ? (
                  <Play size={16} strokeWidth={0} fill="currentColor" />
                ) : (
                  <Pause size={16} strokeWidth={0} fill="currentColor" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                aria-label={muted ? "Attiva audio" : "Disattiva audio"}
                aria-pressed={muted}
                className={ICON_BTN}
              >
                {muted ? (
                  <VolumeX size={18} strokeWidth={2} />
                ) : (
                  <Volume2 size={18} strokeWidth={2} />
                )}
              </button>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                aria-label="Chiudi storie"
                className={ICON_BTN}
              >
                <X size={18} strokeWidth={2.25} />
              </button>
            </div>
          </div>

          <p className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-5 pb-6 pt-16 font-grotesk text-xl font-semibold leading-tight text-white">
            “{story.quote}”
          </p>
        </div>

        <button
          type="button"
          onClick={() => go(1)}
          disabled={index === last}
          aria-label="Storia successiva"
          className={cn(
            ICON_BTN,
            "hidden h-12 w-12 disabled:opacity-30 sm:grid",
          )}
        >
          <ChevronRight size={22} strokeWidth={2.25} />
        </button>
      </div>
      <p className="sr-only" aria-live="polite">
        Storia {index + 1} di {stories.length}: {story.name}
      </p>
    </dialog>
  );
}
