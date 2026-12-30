import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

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
