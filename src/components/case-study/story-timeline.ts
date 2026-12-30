import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { storyMedia } from "./story-media";

// The scroll story, and the only file that imports GSAP. The section is held still by CSS
// (`data-pinned` in QuestionStory.tsx turns on `position: sticky`), not by ScrollTrigger's pin,
// which would move an element that React owns into a wrapper. GSAP only links time to scrolling.

/** The timeline's length: one unit for each step, less the last pause. */
const LENGTH = 4.95;
/** A box that waits for its step is faint, but its words stay readable (4.5:1 in both themes). */
const WAITING_BOX = 0.22;
const WAITING_WORDS = 0.85;

const all = <T extends Element>(root: Element, selector: string) => [...root.querySelectorAll<T>(selector)];

/** Runs the story while the window is large enough for it. Returns the clean up. */
export function startStory(root: HTMLElement): () => void {
  gsap.registerPlugin(ScrollTrigger);
  const track = root.querySelector<HTMLElement>("[data-track]")!;
  const stage = root.querySelector<HTMLElement>("[data-stage]")!;
  const steps = all<HTMLElement>(root, "[data-step]");
  const bars = all<HTMLElement>(root, "[data-bar]");
  const boxes = all<SVGGElement>(root, "[data-n]");
  const wires = all<SVGPathElement>(root, "[data-s]");
  const media = window.matchMedia(storyMedia);

  let context: gsap.Context | undefined;
  /** How far the story had got, kept for when it has to stop: 0 before it, 1 after it. */
  let progress = 0;
  /** The scroll position that `progress` belongs to. */
  let scrolled = 0;
  const note = (part: number) => {
    progress = part;
    scrolled = window.scrollY;
  };

  let measuring = false;
  /** The visitor scrolled since `progress` was noted: their new place counts, not the old one. */
  let movedOn = false;
  const measureStarts = () => {
    measuring = true;
    movedOn = Math.abs(window.scrollY - scrolled) > 1;
  };
  const measureEnds = () => {
    measuring = false;
    scrolled = window.scrollY;
  };

  const inBoxes = (belongs: (step: number) => boolean, what: string) =>
    boxes.filter((box) => belongs(Number(box.dataset.n))).flatMap((box) => all(box, what));

  /** Where the stage stops, in px below the top of the window. */
  const heldAt = () => parseFloat(getComputedStyle(stage).top);
  /** It lets go when the track ends, so the track's extra height is the story's length. */
  const distance = () => track.offsetHeight - stage.offsetHeight;

  const goTo = (part: number) =>
    window.scrollBy({
      top: track.getBoundingClientRect().top - heldAt() + part * distance(),
      behavior: "instant",
    });

  const build = () => {
    root.dataset.pinned = "";
    context = gsap.context(() => {
      wires.forEach((wire) => {
        const length = wire.getTotalLength();
        gsap.set(wire, { strokeDasharray: length, strokeDashoffset: length });
      });
      gsap.set(
        inBoxes((step) => step > 0, "rect"),
        { opacity: WAITING_BOX },
      );
      gsap.set(
        inBoxes((step) => step > 0, "text"),
        { opacity: WAITING_WORDS },
      );
      // Only opacity: `visibility` would hide the other steps from screen readers.
      gsap.set(steps.slice(1), { opacity: 0 });
      gsap.set(bars, { scaleX: 0 });

      const story = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: track,
          start: () => `top ${heldAt()}px`,
          end: () => `+=${distance()}`,
          scrub: 0.6,
          // Only the visitor's own scrolling counts. When a new window size wraps the page above,
          // the same scroll position is another part of the story, so go back to the part they had.
          onUpdate: (self) => {
            if (media.matches && !measuring) note(self.progress);
          },
          onRefresh: (self) => {
            const inside = progress > 0 && progress < 1;
            if (inside && !movedOn && Math.abs(self.progress - progress) > 0.001) goTo(progress);
            else progress = self.progress;
          },
        },
      });
      steps.forEach((step, i) => {
        if (i > 0) {
          story.to(steps[i - 1]!, { opacity: 0, y: -16, duration: 0.15 }, i);
          story.fromTo(step, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.2 }, i + 0.13);
          story.to(
            inBoxes((n) => n === i, "rect, text"),
            { opacity: 1, duration: 0.25 },
            i + 0.1,
          );
        }
        story.to(
          wires.filter((wire) => Number(wire.dataset.s) === i),
          { strokeDashoffset: 0, duration: 0.5, stagger: 0.2 },
          i + 0.15,
        );
        story.to(bars[i]!, { scaleX: 1, duration: LENGTH - 4 }, i);
      });
    }, root);
  };

  const clear = () => {
    context?.revert();
    context = undefined;
    delete root.dataset.pinned;
  };

  /** Changes the story's height without moving what the visitor reads below it. */
  const keepingPlaceBelow = (change: () => void) => {
    const before = root.getBoundingClientRect().bottom;
    change();
    window.scrollBy({ top: root.getBoundingClientRect().bottom - before, behavior: "instant" });
  };

  const stepNow = () => gsap.utils.clamp(0, steps.length - 1, Math.floor(progress * LENGTH - 0.15));

  // While the story is still, the step the visitor reads. It is taken when they scroll, because by
  // the time a new window size is known, the steps have already moved to other places.
  let reading = 0;
  const onScroll = () => {
    if (context || media.matches) return;
    const middle = window.innerHeight / 2;
    const distances = steps.map((step) => {
      const { top, bottom } = step.getBoundingClientRect();
      return Math.abs((top + bottom) / 2 - middle);
    });
    reading = distances.indexOf(Math.min(...distances));
  };

  const onMedia = () => {
    // The browser's own scroll anchoring would correct the same change a second time.
    const page = document.documentElement;
    page.style.overflowAnchor = "none";
    if (media.matches && !context) {
      const { top, bottom } = track.getBoundingClientRect();
      if (top >= window.innerHeight) {
        progress = 0;
        build();
      } else if (bottom <= window.innerHeight / 2) {
        progress = 1;
        keepingPlaceBelow(build);
      } else {
        build();
        // Measured on the page: ScrollTrigger works out a new timeline's start a moment later.
        const part = (reading + 0.6) / LENGTH;
        goTo(part);
        note(part);
      }
    } else if (!media.matches && context) {
      reading = stepNow();
      const place = progress;
      if (place >= 1) keepingPlaceBelow(clear);
      else {
        clear();
        if (place > 0) steps[reading]!.scrollIntoView({ block: "center", behavior: "instant" });
      }
    }
    requestAnimationFrame(() => requestAnimationFrame(() => page.style.removeProperty("overflow-anchor")));
  };

  ScrollTrigger.addEventListener("refreshInit", measureStarts);
  ScrollTrigger.addEventListener("refresh", measureEnds);
  if (media.matches) build();
  media.addEventListener("change", onMedia);
  window.addEventListener("scroll", onScroll, { passive: true });
  // ScrollTrigger measures again when the window changes, but not when the page above it does.
  const page = new ResizeObserver(() => context && ScrollTrigger.refresh(true));
  page.observe(document.body);

  return () => {
    media.removeEventListener("change", onMedia);
    window.removeEventListener("scroll", onScroll);
    page.disconnect();
    clear();
    ScrollTrigger.removeEventListener("refreshInit", measureStarts);
    ScrollTrigger.removeEventListener("refresh", measureEnds);
  };
}
