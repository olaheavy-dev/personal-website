"use client";

import { useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { flushSync } from "react-dom";

type FilmPlayerProps = {
  src: string;
  poster: string;
  /** The film's accessible name while it plays. */
  title: string;
  /** Where the film is explained in words, offered when it cannot load. */
  notesHref: string;
};

// The film is a plain link until the visitor plays it: without JavaScript the link opens the
// file, and nothing of the film downloads before a click (the page budget counts any file that a
// <video> names, scripts/budget-public-files.mjs).
export function FilmPlayer({ src, poster, title, notesHref }: FilmPlayerProps) {
  const [state, setState] = useState<"poster" | "playing" | "failed">("poster");
  const link = useRef<HTMLAnchorElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  // Next.js hides a page the visitor leaves instead of removing it, and a hidden video keeps
  // playing its sound (node_modules/next/dist/docs/01-app/02-guides/preserving-ui-state.md).
  useLayoutEffect(() => () => video.current?.pause(), []);

  const start = (event: MouseEvent) => {
    // "Open in a new tab" and its relatives stay the browser's job.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    // The video must exist inside this click, or the browser may refuse to start it with sound.
    // Starting it here, not in an effect, also keeps it paused when a hidden page returns.
    flushSync(() => setState("playing"));
    video.current?.focus();
    // Refused: the controls are there, so the visitor can press play again.
    video.current?.play().catch(() => {});
  };

  const fail = () => {
    // The focus moves only if the film had it, and never scrolls: the visitor may be reading on.
    const hadFocus = document.activeElement === video.current;
    flushSync(() => setState("failed"));
    if (hadFocus) link.current?.focus({ preventScroll: true });
  };

  if (state === "playing") {
    return (
      <video
        ref={video}
        src={src}
        poster={poster}
        controls
        playsInline
        tabIndex={0}
        aria-label={title}
        onError={fail}
        className="aspect-video w-full rounded-lg border border-border-strong bg-bg-inverse"
      />
    );
  }

  return (
    <>
      <a
        ref={link}
        href={src}
        onClick={start}
        aria-label="Play the film, 58 seconds, with sound"
        className="group relative block overflow-hidden rounded-lg border border-border-strong"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- a small, already compressed poster */}
        <img src={poster} alt="" width={1280} height={720} fetchPriority="high" className="block w-full" />
        <span className="absolute bottom-3 left-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-accent-primary px-5 font-medium text-text-inverse transition-colors duration-150 group-hover:bg-accent-primary-hover sm:bottom-6 sm:left-6">
          <svg className="size-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M7 4.5v15l12-7.5z" />
          </svg>
          Play the film
        </span>
      </a>
      {state === "failed" && (
        <p role="alert" className="mt-3 text-text-secondary">
          The film did not load.{" "}
          <a href={notesHref} className="text-text-link underline underline-offset-4 hover:no-underline">
            Read the viewer notes
          </a>
        </p>
      )}
    </>
  );
}
