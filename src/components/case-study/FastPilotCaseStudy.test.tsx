import { render, screen, within } from "@testing-library/react";
import { fastpilotStudy as study } from "@/lib/lab/fastpilot";
import { FastPilotCaseStudy } from "./FastPilotCaseStudy";

const live = "https://fastpilot.olaheavy.dev";
const repo = "https://github.com/olaheavy-dev/fastpilot";
const show = (liveUrl: string | null = live) =>
  render(<FastPilotCaseStudy liveUrl={liveUrl} repoUrl={repo} />);

// jsdom has neither of these. A small window that is never near the story: the still version.
beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
});
afterEach(() => vi.unstubAllGlobals());

describe("FastPilotCaseStudy", () => {
  it("has one h1 and its parts in the approved order", () => {
    show();
    expect(screen.getAllByRole("heading", { level: 1 }).map((h) => h.textContent)).toEqual([
      "FastPilot: from reading the docs to running the code",
    ]);
    const film = screen.getByRole("link", { name: /^Play the film/ });
    const headings = screen.getAllByRole("heading", { level: 2 });
    expect(headings.map((h) => h.textContent)).toEqual([
      "What the tests say",
      "A real run, start to finish",
      "Follow one question through the system",
      "How strangers' code is kept contained",
      "Two decisions the numbers made",
    ]);
    expect(film.compareDocumentPosition(headings[0]!)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it("takes the diagram's text sizes from the tokens", () => {
    const { container } = show();
    const words = [...container.querySelectorAll("svg[role='img'] text")];
    expect(words.length).toBeGreaterThan(10);
    for (const text of words) {
      expect(text).not.toHaveAttribute("font-size");
      expect(text.getAttribute("class")).toMatch(/\btext-diagram-(title|detail)\b/);
    }
  });

  it("links to the live product only while it has an address", () => {
    const { unmount } = show();
    expect(screen.getByRole("link", { name: "Try FastPilot" })).toHaveAttribute("href", live);
    expect(screen.getByRole("link", { name: "See the code" })).toHaveAttribute("href", repo);
    unmount();
    show(null);
    expect(screen.queryByRole("link", { name: "Try FastPilot" })).toBeNull();
    expect(screen.getByRole("link", { name: "See the code" })).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(5);
  });

  it("credits the music with its source and its licence", () => {
    show();
    expect(screen.getByRole("link", { name: "incompetech.com" })).toHaveAttribute(
      "href",
      "https://incompetech.com/music/royalty-free/",
    );
    expect(screen.getByRole("link", { name: "CC BY 4.0" })).toHaveAttribute(
      "href",
      "https://creativecommons.org/licenses/by/4.0/",
    );
  });

  it("holds what the film says and shows as text, closed at first", () => {
    show();
    const summary = screen.getByText("Read the film: what it says and shows");
    const details = summary.closest("details")!;
    expect(details).not.toHaveAttribute("open");
    expect(details.querySelectorAll("li")).toHaveLength(8);
    expect(details).toHaveTextContent('"FastPilot. Learn FastAPI, fast."');
    expect(details).toHaveTextContent("The first run ends with exit 1 and UnboundLocalError.");
    expect(details.querySelector("code")).toHaveTextContent("UploadFile");
  });

  it("shows each figure with its source link", () => {
    show();
    const section = screen.getByRole("region", { name: "What the tests say" });
    for (const figure of study.figures) expect(within(section).getByText(figure.value)).toBeInTheDocument();
    const hrefs = within(section)
      .getAllByRole("link")
      .map((link) => link.getAttribute("href"));
    expect(hrefs).toEqual(study.figures.map((figure) => figure.source.url));
  });

  it("shows the Agent's real code and output in a box the keyboard can scroll", () => {
    show();
    const code = screen.getByRole("region", { name: "The Agent's code and its output" });
    expect(code).toHaveAttribute("tabindex", "0");
    expect(code).toHaveTextContent('received_bytes += len(message.get("body", b""))');
    expect(code).toHaveTextContent("Oversized: 413 {'detail': 'Maximum upload size is 64 bytes'}");
  });

  it("gives the scroll story its hooks, a described diagram and a way past it", () => {
    show();
    const story = document.querySelector("[data-track] > [data-stage]")!;
    expect(story.querySelectorAll("[data-step]")).toHaveLength(5);
    expect(story.querySelectorAll("[data-bar]")).toHaveLength(5);
    const values = (name: string) =>
      new Set([...story.querySelectorAll(`[${name}]`)].map((el) => el.getAttribute(name)));
    expect(values("data-n")).toEqual(new Set(["0", "1", "2", "3", "4"]));
    expect(values("data-s")).toEqual(new Set(["0", "1", "2", "3", "4"]));
    expect(within(story as HTMLElement).getByRole("img")).toHaveAccessibleName(/^FastPilot's parts/);
    // Its target must exist. It shows only while the story runs (e2e/case-study.spec.ts).
    expect(screen.getByText("Skip the story")).toHaveAttribute("href", "#contained");
    expect(document.getElementById("contained")).toHaveAttribute("tabindex", "-1");
  });
});
