import { describe, expect, it } from "vitest";
import { captionChunks } from "./captions";

const EN = String.fromCharCode(0x2013);
const EM = String.fromCharCode(0x2014);
const line120 =
  "Ask it a question about FastAPI and it answers from the docs, then you can watch it build and practise on your own code.";

describe("captionChunks", () => {
  it("splits a 120 character line into chunks of at most 42 characters", () => {
    expect(line120.length).toBeGreaterThanOrEqual(115);
    const chunks = captionChunks(line120, 10);
    expect(chunks.length).toBeGreaterThan(2);
    for (const c of chunks) expect(c.text.length).toBeLessThanOrEqual(42);
    expect(chunks.map((c) => c.text).join(" ")).toBe(line120);
  });

  it("covers 0 to seconds with no gaps", () => {
    const chunks = captionChunks(line120, 10);
    expect(chunks[0]?.from).toBe(0);
    expect(chunks.at(-1)?.to).toBeCloseTo(10, 6);
    chunks.forEach((c, i) => {
      if (i > 0) expect(c.from).toBe(chunks[i - 1]?.to);
      expect(c.to).toBeGreaterThan(c.from);
    });
  });

  it("never outputs an en dash or an em dash", () => {
    const text = `Fast ${EN} simple ${EM} and clear, 2018${EN}2021, so keep going on to the next idea`;
    const out = captionChunks(text, 6)
      .map((c) => c.text)
      .join(" ");
    expect(out).not.toContain(EN);
    expect(out).not.toContain(EM);
  });

  it("keeps a word longer than the limit whole", () => {
    const chunks = captionChunks("a".repeat(50) + " b", 2, 42);
    expect(chunks[0]?.text).toBe("a".repeat(50));
  });

  it("treats blank paragraphs as spaces and returns nothing for empty text", () => {
    expect(captionChunks("One.\n\nTwo.", 2)).toEqual([{ text: "One. Two.", from: 0, to: 2 }]);
    expect(captionChunks("   ", 2)).toEqual([]);
  });
});
