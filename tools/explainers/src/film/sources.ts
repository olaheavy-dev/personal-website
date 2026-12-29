// The live site's ten sources for the film's question, 29 Dec 2026. Copied from FastPilot's
// tools/demo/film/live-answer.md. Several passages come from the same page or thread.
export const SOURCES = [
  { n: 1, title: "Request Files", from: "Official docs" },
  { n: 2, title: "Request Body Limits", from: "Official docs" },
  { n: 3, title: "Issue 362", from: "GitHub" },
  { n: 4, title: "Discussion 8209", from: "GitHub" },
  { n: 5, title: "Discussion 8209", from: "GitHub" },
  { n: 6, title: "Issue 2578", from: "GitHub" },
  { n: 7, title: "Discussion 8209", from: "GitHub" },
  { n: 8, title: "Discussion 16339", from: "GitHub" },
  { n: 9, title: "Issue 362", from: "GitHub" },
  { n: 10, title: "Issue 362", from: "GitHub" },
] as const;

/** The three parts of the answer, and the source that each one cites. */
export const ANSWER_PARTS = [
  { n: 1, does: "Receive the file", name: "UploadFile", title: ["Request", "Files"], from: "Official docs" },
  {
    n: 2,
    does: "Limit its size",
    name: "max_body_size",
    title: ["Request", "Body Limits"],
    from: "Official docs",
  },
  { n: 5, does: "Save it in pieces", name: "copyfileobj", title: ["Discussion", "8209"], from: "GitHub" },
] as const;
