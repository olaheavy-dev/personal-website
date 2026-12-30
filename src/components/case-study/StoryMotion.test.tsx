import { act, render } from "@testing-library/react";
import { Activity, type ReactNode } from "react";

const stop = vi.fn();
const startStory = vi.fn<(root: HTMLElement) => () => void>(() => stop);
/** Set by a test to hold the download back, or to make it fail. */
let download: Promise<void> = Promise.resolve();
const requested = vi.fn();

let top = 0;
let large = true;
let onMedia: (() => void) | undefined;
let onNear: (() => void) | undefined;
let asked = "";

const settle = () => act(async () => void (await new Promise((done) => setTimeout(done))));
const come = async (to: number) => {
  top = to;
  onNear?.();
  await settle();
};

/** A fresh copy for each test, because the module remembers that the motion was downloaded. */
async function show() {
  vi.resetModules();
  vi.doMock("./story-timeline", async () => {
    requested();
    await download;
    return { startStory };
  });
  const { StoryMotion } = await import("./StoryMotion");
  const page = (mode: "visible" | "hidden", children: ReactNode = "Story") => (
    <Activity mode={mode}>
      <StoryMotion>{children}</StoryMotion>
    </Activity>
  );
  const view = render(page("visible"));
  await settle();
  return { ...view, go: async (mode: "visible" | "hidden") => act(async () => view.rerender(page(mode))) };
}

beforeEach(() => {
  top = 3000;
  large = true;
  download = Promise.resolve();
  onMedia = onNear = undefined;
  vi.clearAllMocks();
  vi.stubGlobal("innerHeight", 900);
  vi.stubGlobal("matchMedia", (query: string) => {
    asked = query;
    return {
      get matches() {
        return large;
      },
      addEventListener: (_: string, listener: () => void) => (onMedia = listener),
      removeEventListener: () => (onMedia = undefined),
    };
  });
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: () => void) {
        onNear = callback;
      }
      observe() {}
      disconnect() {
        onNear = undefined;
      }
    },
  );
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
    () => ({ top, bottom: top + 800 }) as DOMRect,
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.doUnmock("./story-timeline");
});

describe("StoryMotion", () => {
  it("asks for a wide and tall window and no wish for less motion", async () => {
    await show();
    expect(asked).toBe(
      "(min-width: 53.8125rem) and (min-height: 43.75rem) and (prefers-reduced-motion: no-preference)",
    );
  });

  it("downloads nothing while the story is far away, then starts it once when it comes near", async () => {
    await show();
    await come(1701);
    expect(requested).not.toHaveBeenCalled();
    await come(1700);
    await come(1200);
    expect(requested).toHaveBeenCalledOnce();
    expect(startStory).toHaveBeenCalledOnce();
  });

  it("downloads nothing for a small window or less motion, and starts if that changes", async () => {
    large = false;
    await show();
    await come(1500);
    expect(requested).not.toHaveBeenCalled();
    large = true;
    onMedia?.();
    await settle();
    expect(startStory).toHaveBeenCalledOnce();
  });

  it("leaves a visitor who is already at the story, or below it, with the still version", async () => {
    await show();
    await come(899);
    await come(-2000);
    expect(requested).not.toHaveBeenCalled();
  });

  it("does not start when the visitor reaches the story during the download, but does on a later approach", async () => {
    let finish = () => {};
    download = new Promise((done) => (finish = done));
    await show();
    await come(1500);
    top = 600;
    finish();
    await settle();
    expect(requested).toHaveBeenCalledOnce();
    expect(startStory).not.toHaveBeenCalled();
    await come(1500);
    expect(startStory).toHaveBeenCalledOnce();
  });

  it("does not start when the page has gone during the download", async () => {
    let finish = () => {};
    download = new Promise((done) => (finish = done));
    const { go } = await show();
    await come(1500);
    await go("hidden");
    finish();
    await settle();
    expect(startStory).not.toHaveBeenCalled();
  });

  it("stays still when the download fails", async () => {
    download = Promise.reject(new Error("offline"));
    download.catch(() => {});
    const { container } = await show();
    await come(1500);
    expect(startStory).not.toHaveBeenCalled();
    expect(container).toHaveTextContent("Story");
  });

  it("waits for a jump by keyboard to end, and then looks where the visitor is", async () => {
    await show();
    await act(async () => void window.dispatchEvent(new KeyboardEvent("keydown", { key: "End" })));
    await come(1500);
    expect(requested).not.toHaveBeenCalled();
    window.dispatchEvent(new Event("scrollend"));
    await settle();
    expect(startStory).toHaveBeenCalledOnce();
  });

  it("starts during a wheel scroll that follows a key", async () => {
    await show();
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab" }));
    window.dispatchEvent(new Event("wheel"));
    await come(1500);
    expect(startStory).toHaveBeenCalledOnce();
  });

  it("stays still, and reports it, when the story cannot start, also on return", async () => {
    const report = vi.fn();
    vi.stubGlobal("reportError", report);
    startStory.mockImplementationOnce(() => {
      throw new Error("no path length");
    });
    const { go, container } = await show();
    await come(1500);
    expect(report).toHaveBeenCalledOnce();
    await go("hidden");
    await go("visible");
    expect(startStory).toHaveBeenCalledOnce();
    expect(container).toHaveTextContent("Story");
  });

  it("cleans up when the page goes, and starts again at once when it returns, wherever the visitor is", async () => {
    const { go } = await show();
    await come(1500);
    await go("hidden");
    expect(stop).toHaveBeenCalledOnce();
    top = -500;
    await go("visible");
    expect(startStory).toHaveBeenCalledTimes(2);
    expect(requested).toHaveBeenCalledOnce();
  });

  it("does not start by itself on return if it never ran", async () => {
    const { go } = await show();
    await go("hidden");
    top = -500;
    await go("visible");
    await settle();
    expect(startStory).not.toHaveBeenCalled();
  });
});
