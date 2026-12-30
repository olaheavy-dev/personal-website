import { startStory } from "./story-timeline";

// jsdom draws nothing, so the story itself is tested in e2e/case-study.spec.ts. This is the one
// case a browser cannot show: something fails after the story has begun to change the page.
it("leaves the still version as it was when it fails part way", () => {
  vi.stubGlobal("matchMedia", () => ({
    matches: true,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  const root = document.createElement("div");
  root.innerHTML = `<div data-track><div data-stage>
    <span data-bar></span><p data-step>One</p><p data-step>Two</p>
    <svg><path data-s="0"></path><path data-s="1"></path></svg></div></div>`;
  document.body.append(root);
  const [first, second] = root.querySelectorAll("path");
  Object.assign(first!, { getTotalLength: () => 10 });
  Object.assign(second!, {
    getTotalLength: () => {
      throw new Error("no path length");
    },
  });
  const before = root.outerHTML;
  expect(() => startStory(root)).toThrow("no path length");
  expect(root.outerHTML.replaceAll(' style=""', "")).toBe(before);
  root.remove();
  vi.unstubAllGlobals();
});
