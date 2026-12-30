import { expect, test } from "@playwright/test";

// FastPilot's case study (/lab/fastpilot, issue #161).

const film = "/media/fastpilot/fastpilot-film.mp4";

test("the film is served in parts, which Safari needs before it plays anything", async ({ request }) => {
  const response = await request.get(film, { headers: { Range: "bytes=0-1" } });
  expect(response.status()).toBe(206);
  expect(response.headers()["content-type"]).toBe("video/mp4");
  expect(response.headers()["content-range"]).toMatch(/^bytes 0-1\/\d+$/);
});
