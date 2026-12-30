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
