import { fastpilotStudy as study } from "./fastpilot";

const strings = (value: unknown): string[] =>
  typeof value === "string"
    ? [value]
    : value && typeof value === "object"
      ? Object.values(value).flatMap(strings)
      : [];

describe("the FastPilot case study's words", () => {
  it("gives every figure and decision a source in FastPilot's repository (decision 0005)", () => {
    const sources = [...study.figures, ...study.decisions, study.run].map((item) => item.source.url);
    expect(sources).toHaveLength(6);
    for (const url of sources) expect(url).toMatch(/^https:\/\/github\.com\/olaheavy-dev\/fastpilot[/#]/);
  });

  it("dates every figure and decision", () => {
    for (const item of [...study.figures, ...study.decisions]) expect(item.text).toMatch(/20\d\d/);
  });

  // The owner approved these words after a review found two that claimed too much, so a change
  // here is a decision: check it against the source first, then change both.
  it("keeps the approved words beside each figure", () => {
    expect(study.figures.map(({ value, text }) => `${value}: ${text}`)).toEqual([
      "7 → 9/10: Agent tasks solved, first try against after fixing its own errors. 5 December 2026, with the model used then.",
      "0.900: Share of claims backed by a source, as scored by an AI judge (1 is all of them). 28 December 2026, the model live since that day, 12 questions asked three times each.",
      "0 × 5xx: No server errors with 8 simulated visitors at once, each asking 3 questions, beside 2 agent runs. June 2026.",
    ]);
    expect(
      study.decisions.flatMap(({ bars }) => bars.map(({ label, value }) => `${label}: ${value}`)),
    ).toEqual([
      "First model (BGE): 9.3% cut short",
      "Voyage-4-lite: None",
      "Search only: 22 points",
      "Search, then rerank: 43 points",
    ]);
  });

  it("names no answer model and no test run that never happened", () => {
    expect(strings(study).join("\n")).not.toMatch(/gemini|gpt|claude|pytest|passed in/i);
  });

  it("tells the story in five steps", () => {
    expect(study.story.steps.map((step) => step.title)).toEqual([
      "You ask",
      "It searches two ways",
      "It answers with sources",
      "The Agent runs the code",
      "You change it",
    ]);
  });
});
