import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// FastPilot's case study (/lab/fastpilot, issue #161).

const film = "/media/fastpilot/fastpilot-film.mp4";

test("the film is served in parts, which Safari needs before it plays anything", async ({ request }) => {
  const response = await request.get(film, { headers: { Range: "bytes=0-1" } });
  expect(response.status()).toBe(206);
  expect(response.headers()["content-type"]).toBe("video/mp4");
  expect(response.headers()["content-range"]).toMatch(/^bytes 0-1\/\d+$/);
});

const path = "/lab/fastpilot";
const title = "FastPilot: from reading the docs to running the code";
const steps = [
  "You ask",
  "It searches two ways",
  "It answers with sources",
  "The Agent runs the code",
  "You change it",
];
const playName = "Play the film, 58 seconds, with sound";

const remote = Boolean(process.env.E2E_BASE_URL);

/** The flags of a live site decide whether the page shows. Hidden, it answers 404: nothing to test. */
function onlyWhileShown() {
  test.beforeEach(async ({ request }) => {
    if (!remote) return;
    test.skip((await request.get(path)).status() === 404, "the live site hides this page");
  });
}

test("a live site lists the page in its site map only while it shows it", async ({ request }) => {
  test.skip(!remote, "e2e/flags.spec.ts tests both cases locally");
  // The two are cached apart, so just after a flag changes they can disagree for a few seconds.
  await expect
    .poll(
      async () => {
        const page = (await request.get(path)).status();
        const map = await request.get("/sitemap.xml");
        const listed = (await map.text()).includes(`${path}</loc>`);
        return `page ${page}, site map ${map.status()}, ${listed ? "listed" : "not listed"}`;
      },
      { timeout: 15_000 },
    )
    .toMatch(/^(page 200, site map 200, listed|page 404, site map 200, not listed)$/);
});

test.describe("case study page", () => {
  onlyWhileShown();

  test("answers 200 with its title, description, canonical link and one h1", async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(/^FastPilot case study \|/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText([title]);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      /^A learning companion for FastAPI\./,
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/lab\/fastpilot$/);
  });

  test("is axe clean in both themes, closed and with the film's words open", async ({ page }) => {
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      await page.goto(path);
      await page.getByText("Read the film: what it says and shows").click();
      await expect(page.getByText("Music plays under the voice.")).toBeVisible();
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(results.violations, colorScheme).toEqual([]);
    }
  });

  test("never scrolls sideways, even at 375 px, and shows the diagram only where its text is readable", async ({
    page,
  }) => {
    const overflow = () =>
      page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    const diagram = page.getByRole("img", { name: /^FastPilot's parts/ });
    await page.goto(path);
    expect(await overflow()).toBeLessThanOrEqual(0);
    for (const [width, shown] of [
      [375, false],
      [600, false],
      [601, true],
      [861, true],
    ] as const) {
      await page.setViewportSize({ width, height: 800 });
      expect(await overflow(), `${width}`).toBeLessThanOrEqual(0);
      await expect(diagram, `${width}`).toBeVisible({ visible: shown });
      for (const name of steps) await expect(page.getByRole("heading", { level: 3, name })).toBeVisible();
    }
  });

  test("lets the keyboard reach every link, the film's words and the code", async ({ page }) => {
    await page.goto(path);
    const reached = await page.evaluate(
      () => document.querySelectorAll("#main :is(a[href], summary, [tabindex='0'])").length,
    );
    await page.locator("#main a").first().focus();
    const seen = new Set<string>();
    for (let i = 0; i < reached; i += 1) {
      seen.add(
        await page.evaluate(() => {
          const el = document.activeElement!;
          return el.closest("#main") ? (el.getAttribute("aria-label") ?? el.textContent ?? "") : "";
        }),
      );
      await page.keyboard.press("Tab");
    }
    expect(seen).toContain(playName);
    expect(seen).toContain("Read the film: what it says and shows");
    expect(seen).toContain("The Agent's code and its output");
    // The last focusable thing in the page is reached, so nothing traps the keyboard before it.
    expect(
      [...seen].some((name) => name.startsWith("See the comparison (FastPilot retrieval strategy")),
    ).toBe(true);
  });

  test("plays the film in place, and stops its sound when the visitor follows a link", async ({ page }) => {
    const requested: string[] = [];
    page.on("request", (request) => requested.push(new URL(request.url()).pathname));
    await page.goto(path, { waitUntil: "networkidle" });
    expect(requested).toContain("/media/fastpilot/poster.jpg");
    expect(requested).not.toContain(film);
    await page.getByRole("link", { name: playName }).click();
    const video = page.locator("video");
    await expect(video).toBeFocused();
    await expect.poll(() => video.evaluate((el: HTMLVideoElement) => el.currentTime)).toBeGreaterThan(0);
    expect(requested).toContain(film);
    // Next.js keeps the page it leaves, hidden, so the element can still be asked.
    const handle = await video.elementHandle();
    await page
      .getByRole("link", { name: /Sunkanmi/ })
      .first()
      .click();
    await expect(page).toHaveURL(/\/$/);
    expect(await handle!.evaluate((el) => (el as HTMLVideoElement).paused)).toBe(true);
  });

  test("does not move a visitor who reads on when the film breaks", async ({ page }) => {
    await page.goto(path);
    await page.getByRole("link", { name: playName }).click();
    await page
      .getByRole("heading", { level: 2, name: "Two decisions the numbers made" })
      .scrollIntoViewIfNeeded();
    const before = await page.evaluate(() => window.scrollY);
    expect(before).toBeGreaterThan(1000);
    // The film still has the focus here: scrolling does not move it.
    await page.locator("video").dispatchEvent("error");
    await expect(page.getByRole("main").getByRole("alert")).toBeAttached();
    expect(Math.abs((await page.evaluate(() => window.scrollY)) - before)).toBeLessThan(200);
  });

  test("draws the code's focus ring inside its box, where the rounded frame cannot cut it off", async ({
    page,
  }) => {
    await page.goto(path);
    const code = page.getByRole("region", { name: "The Agent's code and its output" });
    await code.focus();
    await expect(code).toHaveCSS("box-shadow", /inset/);
  });

  test("says so when the film cannot load", async ({ page }) => {
    await page.route(`**${film}`, (route) => route.abort());
    await page.goto(path);
    await page.getByRole("link", { name: playName }).click();
    await expect(page.getByRole("main").getByRole("alert")).toContainText("The film did not load.");
    await expect(page.getByRole("link", { name: "Read the viewer notes" })).toBeVisible();
  });
});

test.describe("without JavaScript", () => {
  onlyWhileShown();
  test.use({ javaScriptEnabled: false });

  test("the whole page can be read and the film can be reached", async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
    await expect(page.getByRole("heading", { level: 2 })).toHaveText([
      "What the tests say",
      "A real run, start to finish",
      "Follow one question through the system",
      "How strangers' code is kept contained",
      "Two decisions the numbers made",
      /./,
    ]);
    for (const name of steps) await expect(page.getByRole("heading", { level: 3, name })).toBeVisible();
    await expect(page.getByRole("link", { name: playName })).toHaveAttribute("href", film);
  });
});

/** What the test of the measuring frame adds to the page. */
type Hooks = { move: (top: number) => void; frame: number; measured: number; onFrame?: () => void };

test.describe("the scroll story", () => {
  onlyWhileShown();
  test.beforeEach(() => {
    test.skip(test.info().project.name !== "desktop-light", "it sets its own window sizes");
  });

  const story = (page: Page) => page.locator("[data-track]");
  const stage = (page: Page) => page.locator("[data-stage]");
  const pinned = (page: Page) => page.locator("[data-pinned]");
  const skip = (page: Page) => page.getByRole("link", { name: "Skip the story" });
  const scrollTo = (page: Page, y: number) =>
    page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
  const opacities = (page: Page) =>
    page
      .locator("[data-step]")
      .evaluateAll((all) => all.map((step) => Number(getComputedStyle(step).opacity)));

  /** Opens the page, comes near the story, and waits until the motion runs. */
  async function begin(page: Page, size = { width: 1440, height: 900 }) {
    await page.setViewportSize(size);
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const top = await story(page).evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    await scrollTo(page, top - size.height - 300);
    await expect(pinned(page)).toBeVisible();
  }
  /** Scrolls so far through the story: 0 where it stops, 1 where it lets go. */
  async function goTo(page: Page, part: number) {
    const y = await story(page).evaluate((track, at) => {
      const held = track.querySelector<HTMLElement>("[data-stage]")!;
      const start = track.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(held).top);
      return start + at * ((track as HTMLElement).offsetHeight - held.offsetHeight);
    }, part);
    await scrollTo(page, y);
  }
  /** The part of the story the visitor is at, from what is on the screen. */
  const partNow = (page: Page) =>
    story(page).evaluate((track) => {
      const held = track.querySelector<HTMLElement>("[data-stage]")!;
      const gone = parseFloat(getComputedStyle(held).top) - track.getBoundingClientRect().top;
      return gone / ((track as HTMLElement).offsetHeight - held.offsetHeight);
    });
  const middleOf = (step: number) => (step + 0.6) / 4.95;
  const only = (step: number) => steps.map((_, i) => (i === step ? 1 : 0));

  /** Every script the page downloads that is GSAP. */
  function watchForGsap(page: Page) {
    const found: Promise<boolean>[] = [];
    page.on("response", (response) => {
      if (response.request().resourceType() === "script")
        found.push(
          response.text().then(
            (body) => body.includes("ScrollTrigger"),
            () => false,
          ),
        );
    });
    return async () => (await Promise.all(found)).filter(Boolean).length;
  }

  test("plays its five steps forward and back, and keeps every heading for screen readers", async ({
    page,
  }) => {
    await begin(page);
    for (const step of [0, 1, 2, 3, 4, 3, 2, 1, 0]) {
      await goTo(page, middleOf(step));
      await expect.poll(() => opacities(page), { message: steps[step] }).toEqual(only(step));
      for (const name of steps)
        await expect(page.getByRole("heading", { level: 3, name, includeHidden: false })).toHaveCount(1);
      const { y, height } = (await stage(page).boundingBox())!;
      expect(Math.round(y)).toBe(72);
      expect(Math.round(y + height)).toBe(900);
    }
  });

  test("leaves the words nearly blank for less than 60 px between two steps", async ({ page }) => {
    await begin(page);
    // 0.09 of a step is 58 px. At both ends of it, one step's words are at least half visible.
    for (const [at, step] of [
      [1.055, 0],
      [1.145, 1],
    ] as const) {
      await goTo(page, at / 4.95);
      await expect.poll(async () => (await opacities(page))[step], { message: `${at}` }).toBeGreaterThan(0.5);
    }
  });

  test("moves the words by the design token's distance, which grows with the text size", async ({ page }) => {
    await page.addInitScript(() =>
      document.addEventListener("DOMContentLoaded", () =>
        document.documentElement.style.setProperty("--story-step-travel", "3rem"),
      ),
    );
    await begin(page);
    // A third of the way through the first step's fade: a third of 48 px, upwards.
    await goTo(page, 1.04 / 4.95);
    const moved = () =>
      page
        .locator("[data-step]")
        .first()
        .evaluate((step) => new DOMMatrix(getComputedStyle(step).transform).m42);
    await expect.poll(moved).toBeCloseTo(-16, 0);
  });

  test("draws the diagram step by step, and its waiting words stay readable", async ({ page }) => {
    await begin(page);
    await goTo(page, middleOf(1));
    const opacity = (selector: string) =>
      page
        .locator(selector)
        .evaluateAll((all) => [...new Set(all.map((el) => getComputedStyle(el).opacity))]);
    await expect.poll(() => opacity('[data-n="1"] :is(rect, text)')).toEqual(["1"]);
    expect(await opacity('[data-n="4"] rect')).toEqual(["0.22"]);
    expect(await opacity('[data-n="4"] text')).toEqual(["0.85"]);
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      const results = await new AxeBuilder({ page }).include("[data-stage]").analyze();
      expect(results.violations, colorScheme).toEqual([]);
    }
  });

  test("downloads GSAP only when the story is near", async ({ page }) => {
    const gsap = watchForGsap(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(path, { waitUntil: "networkidle" });
    expect(await gsap()).toBe(0);
    await story(page).evaluate((el) =>
      window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 1200, behavior: "instant" }),
    );
    await expect(pinned(page)).toBeVisible();
    expect(await gsap()).toBeGreaterThan(0);
  });

  test("stops in the right place after the page above it grows", async ({ page }) => {
    await begin(page);
    const words = page.getByText("Read the film: what it says and shows");
    await words.click();
    await expect(page.getByText("Music plays under the voice.")).toBeVisible();
    // ScrollTrigger measures again within about 200 ms of a change.
    await page.waitForTimeout(500);
    await goTo(page, middleOf(2));
    await expect.poll(() => opacities(page)).toEqual(only(2));
    await goTo(page, 0);
    await expect.poll(() => opacities(page)).toEqual(only(0));
  });

  test("keeps the visitor's step when the window becomes small in the middle, and large again", async ({
    page,
  }) => {
    await begin(page);
    await goTo(page, middleOf(2));
    await expect.poll(() => opacities(page)).toEqual(only(2));
    await page.setViewportSize({ width: 700, height: 900 });
    await expect(pinned(page)).toHaveCount(0);
    await expect.poll(() => opacities(page)).toEqual([1, 1, 1, 1, 1]);
    await expect(page.getByRole("heading", { level: 3, name: steps[2] })).toBeInViewport();
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(pinned(page)).toHaveCount(1);
    await expect.poll(() => opacities(page)).toEqual(only(2));
  });

  test("keeps the visitor's step when the page above wraps again at another large size", async ({ page }) => {
    await begin(page);
    // Just after a change of step, where a small drift shows.
    await goTo(page, 3.4 / 4.95);
    await expect.poll(() => opacities(page)).toEqual(only(3));
    for (const width of [900, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(600);
      await expect.poll(() => partNow(page), { message: `${width}` }).toBeCloseTo(3.4 / 4.95, 2);
      await expect.poll(() => opacities(page)).toEqual(only(3));
    }
  });

  test("never pulls the visitor back when it measures again while they scroll", async ({ page }) => {
    // The visitor must move in the very frame that measures, just before it. This loop starts before
    // GSAP's own, so its callback runs first in every frame. GSAP measures from the top of the page,
    // so its scroll to 0 shows when it does. The test aims its move earlier or later until enough
    // moves land in that frame, however slow the machine is.
    await page.addInitScript(() => {
      const hooks = window as unknown as Hooks;
      const scroll = window.scrollTo.bind(window) as (...to: unknown[]) => void;
      hooks.move = (top) => scroll({ top, behavior: "instant" });
      hooks.frame = 0;
      hooks.measured = 0;
      window.scrollTo = ((...to: unknown[]) => {
        if (to[0] === 0 && to[1] === 0) hooks.measured = hooks.frame;
        scroll(...to);
      }) as typeof window.scrollTo;
      const loop = () => {
        requestAnimationFrame(loop);
        hooks.frame += 1;
        hooks.onFrame?.();
      };
      requestAnimationFrame(loop);
    });
    await begin(page);
    await goTo(page, middleOf(1));
    await expect.poll(() => opacities(page)).toEqual(only(1));
    const { landed, pulled } = await page.evaluate(async () => {
      const hooks = window as unknown as Hooks;
      const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
      const pulled: number[] = [];
      let aim = 200;
      for (let go = 0; go < 40 && pulled.length < 3; go += 1) {
        await wait(400);
        const to = scrollY + (go % 2 ? -600 : 600);
        const asked = performance.now();
        const before = hooks.frame;
        window.dispatchEvent(new Event("resize"));
        const moved = await new Promise<number>((done) => {
          hooks.onFrame = () => {
            if (performance.now() - asked < aim) return;
            hooks.onFrame = undefined;
            hooks.move(to);
            done(hooks.frame);
          };
        });
        await wait(300);
        if (hooks.measured === moved) pulled.push(Math.round(Math.abs(scrollY - to)));
        // Measured before the move: aim earlier. Not yet at the move: aim later.
        else aim += hooks.measured > before && hooks.measured < moved ? -7 : 5;
      }
      return { landed: pulled.length, pulled };
    });
    expect(landed, "moves in the frame that measures").toBe(3);
    expect(Math.max(...pulled), pulled.join(" ")).toBeLessThan(2);
  });

  test("keeps the visitor's part of the story when the page above it grows", async ({ page }) => {
    await begin(page);
    for (const part of [0.3, 0.53, 0.8]) {
      await goTo(page, part);
      await expect.poll(() => partNow(page)).toBeCloseTo(part, 2);
      // Once with the browser's own correction (scroll anchoring) and once without, as in Safari.
      for (const anchor of ["auto", "none"]) {
        await page.evaluate((value) => {
          document.documentElement.style.overflowAnchor = value;
          const added = document.createElement("div");
          added.style.height = "300px";
          document.querySelector("[data-track]")!.closest("section")!.before(added);
        }, anchor);
        await page.waitForTimeout(500); // past ScrollTrigger's 200 ms, so a wrong move would show
        await expect.poll(() => partNow(page), { message: `${part} ${anchor}` }).toBeCloseTo(part, 2);
      }
    }
  });

  test("does not pull in a visitor who sees only the story's edge when the window grows", async ({
    page,
  }) => {
    // A visitor who has been at the story and is now above it.
    await begin(page, { width: 1440, height: 900 });
    await page.setViewportSize({ width: 1440, height: 690 });
    await expect(pinned(page)).toHaveCount(0);
    for (const edge of [860, 600]) {
      const y = await story(page).evaluate(
        (track, at) => track.getBoundingClientRect().top + scrollY - at,
        edge,
      );
      await scrollTo(page, y);
      const before = await page.evaluate(() => scrollY);
      await page.setViewportSize({ width: 1440, height: 900 });
      await expect(pinned(page)).toHaveCount(1);
      await page.waitForTimeout(400);
      expect(Math.abs((await page.evaluate(() => scrollY)) - before), `${edge}`).toBeLessThan(2);
      await page.setViewportSize({ width: 1440, height: 690 });
      await expect(pinned(page)).toHaveCount(0);
    }
  });

  test("lets the End key reach the end of the page", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(path, { waitUntil: "networkidle" });
    await page.evaluate(() => (document.documentElement.style.scrollBehavior = "smooth"));
    await page.keyboard.press("End");
    const left = () =>
      page.evaluate(() => Math.round(document.documentElement.scrollHeight - innerHeight - scrollY));
    await expect.poll(left).toBeLessThan(2);
    await page.waitForTimeout(500);
    expect(await left()).toBeLessThan(2);
  });

  test("does not move a visitor below the story when the window changes", async ({ page }) => {
    await begin(page);
    const heading = page.getByRole("heading", { level: 2, name: "How strangers' code is kept contained" });
    await heading.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    const place = async () => (await heading.boundingBox())!.y;
    await page.waitForTimeout(300); // the story sees the scroll in the next frame
    // Only the height changes, so nothing above wraps again and any move is the story's.
    await page.setViewportSize({ width: 1440, height: 690 });
    await expect(pinned(page)).toHaveCount(0);
    const small = await place();
    expect(small).toBeGreaterThan(0);
    expect(small).toBeLessThan(690);
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(pinned(page)).toHaveCount(1);
    expect(Math.abs((await place()) - small)).toBeLessThan(5);
  });

  for (const size of [
    { width: 1280, height: 720 },
    { width: 861, height: 700 },
    { width: 1920, height: 1080 },
  ])
    test(`fits below the header at ${size.width} by ${size.height}`, async ({ page }) => {
      await begin(page, size);
      for (const step of [0, 1, 2, 3, 4]) {
        await goTo(page, middleOf(step));
        await expect.poll(() => opacities(page)).toEqual(only(step));
        const words = (await page.locator("[data-step]").nth(step).boundingBox())!;
        const bars = (await page.locator("[data-bar]").first().locator("..").boundingBox())!;
        const map = (await page.locator(".story-map").boundingBox())!;
        const list = (await page.locator("[data-stage] ol").boundingBox())!;
        expect(words.y + words.height / 2, "in the middle of its place").toBeCloseTo(
          list.y + list.height / 2,
          0,
        );
        expect(bars.y).toBeGreaterThanOrEqual(72);
        expect(words.y, "clear of the progress bars").toBeGreaterThan(bars.y + bars.height);
        expect(words.y + words.height).toBeLessThanOrEqual(size.height);
        expect(map.y).toBeGreaterThanOrEqual(72);
        expect(map.y + map.height).toBeLessThanOrEqual(size.height);
      }
    });

  for (const { name, width, height, reducedMotion } of [
    { name: "a low window", width: 1280, height: 640, reducedMotion: "no-preference" },
    { name: "a phone", width: 390, height: 844, reducedMotion: "no-preference" },
    { name: "less motion", width: 1440, height: 900, reducedMotion: "reduce" },
  ] as const)
    test(`stays still, without GSAP, for ${name}`, async ({ page }) => {
      const gsap = watchForGsap(page);
      await page.emulateMedia({ reducedMotion });
      await page.setViewportSize({ width, height });
      await page.goto(path);
      for (const step of steps) {
        const heading = page.getByRole("heading", { level: 3, name: step });
        await heading.scrollIntoViewIfNeeded();
        await expect(heading).toBeInViewport();
      }
      await page.waitForLoadState("networkidle");
      expect(await opacities(page)).toEqual([1, 1, 1, 1, 1]);
      expect(await gsap()).toBe(0);
      await expect(skip(page)).toBeHidden();
      await expect(pinned(page)).toHaveCount(0);
    });

  test("can be skipped: the focus goes to the next heading", async ({ page }) => {
    await begin(page);
    await skip(page).focus();
    await page.keyboard.press("Enter");
    const next = page.getByRole("heading", { level: 2, name: "How strangers' code is kept contained" });
    await expect(next).toBeFocused();
    await expect(next).toBeInViewport();
  });

  test("brings the visitor back to the same place after a link and Back", async ({ page }) => {
    await begin(page);
    const heading = page.getByRole("heading", { level: 2, name: "Two decisions the numbers made" });
    await heading.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    const before = (await heading.boundingBox())!.y;
    // Not Playwright's click: it scrolls the sticky header into view first, which moves the page.
    await page
      .getByRole("link", { name: /Sunkanmi/ })
      .first()
      .evaluate((link: HTMLElement) => link.click());
    await expect(page).toHaveURL(/\/$/);
    await page.goBack();
    await expect(page).toHaveURL(/fastpilot$/);
    await expect(pinned(page)).toHaveCount(1);
    await expect.poll(async () => Math.abs((await heading.boundingBox())!.y - before)).toBeLessThan(2);
  });

  test("keeps the still version when GSAP cannot be downloaded", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(String(error)));
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(path, { waitUntil: "networkidle" });
    const lost = page.waitForEvent("requestfailed");
    await page.route("**/_next/static/**", (route) => route.abort());
    await story(page).evaluate((el) =>
      window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 1200, behavior: "instant" }),
    );
    await lost;
    await page.waitForTimeout(300);
    expect(await opacities(page)).toEqual([1, 1, 1, 1, 1]);
    await expect(pinned(page)).toHaveCount(0);
    expect(errors).toEqual([]);
  });
});
