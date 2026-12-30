"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { storyMedia } from "./story-media";

type Timeline = typeof import("./story-timeline");

/** The motion starts to download when the story is this close to the window, in px. */
const NEAR = 800;

// Kept after the first download, so a page the visitor comes back to can start at once.
let timeline: Timeline | undefined;

/**
 * Adds the scroll story to the still version inside it, on windows large enough for it. Everything
 * here only decides when: GSAP is in ./story-timeline, which is downloaded when it is needed.
 */
export function StoryMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const ran = useRef(false);

  useLayoutEffect(() => {
    const story = root.current!;
    const media = window.matchMedia(storyMedia);
    let gone = false;
    let loading = false;
    let stop: (() => void) | undefined;

    const start = (from: Timeline) => {
      ran.current = true;
      observer.disconnect();
      stop = from.startStory(story);
    };

    // Starting makes the story much taller. That is safe only while all of it is still below the
    // window: a visitor who is already reading it keeps the still version.
    const ahead = () => {
      const { top } = story.getBoundingClientRect();
      return top >= window.innerHeight && top <= window.innerHeight + NEAR;
    };

    const consider = async () => {
      if (stop || loading || !media.matches || !ahead()) return;
      loading = true;
      try {
        timeline ??= await import("./story-timeline");
        // The visitor may have scrolled, resized or left during the download.
        if (!gone && media.matches && ahead()) start(timeline);
      } catch {
        // Not downloaded: the still version is complete without it.
      } finally {
        loading = false;
      }
    };

    const observer = new IntersectionObserver(consider, { rootMargin: `${NEAR}px 0px` });
    media.addEventListener("change", consider);

    // Next.js hides a page the visitor leaves and shows it again on Back. The story must have its
    // full height before the browser returns to the old scroll position, so it does not wait.
    if (ran.current && timeline && media.matches) start(timeline);
    else observer.observe(story);

    return () => {
      gone = true;
      observer.disconnect();
      media.removeEventListener("change", consider);
      stop?.();
    };
  }, []);

  return (
    <div ref={root} className="group/story">
      {children}
    </div>
  );
}
