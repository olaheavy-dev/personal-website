// Every word, figure and source on FastPilot's case study (/lab/fastpilot, issue #161), approved
// by the owner on 30 Dec 2026 (docs/design-review/case-study/REVIEW.md). One module so the page,
// its metadata and its tests read the same words. The two product links come from the database.
// Text in backticks is code (InlineCode).

const repo = "https://github.com/olaheavy-dev/fastpilot";
const doc = (path: string) => `${repo}/blob/main/${path}`;

export type Source = {
  /** The link's visible words. */
  label: string;
  url: string;
  /** Where the link goes, for screen readers. */
  page: string;
};

/** One piece of a code line and how it is coloured. */
export type CodeToken = { text: string; kind?: "keyword" | "string" | "comment" };
export type CodeLine = { tokens: readonly CodeToken[]; highlight?: boolean };

const k = (text: string): CodeToken => ({ text, kind: "keyword" });
const s = (text: string): CodeToken => ({ text, kind: "string" });
const c = (text: string): CodeToken => ({ text, kind: "comment" });
const t = (text: string): CodeToken => ({ text });
const line = (...tokens: CodeToken[]): CodeLine => ({ tokens });
const marked = (...tokens: CodeToken[]): CodeLine => ({ tokens, highlight: true });

const readme = "FastPilot README";

export const fastpilotStudy = {
  title: "FastPilot: from reading the docs to running the code",
  metaTitle: "FastPilot case study",
  intro:
    "A learning companion for FastAPI. Ask a question and get an answer with its sources, watch an agent write and run an example, then change it yourself.",
  repoUrl: repo,
  links: { live: "Try FastPilot", code: "See the code" },
  facts: [
    { term: "Role", value: "Product design, architecture and engineering" },
    { term: "Built with", value: "FastAPI, Streamlit, Qdrant, Voyage AI, Redis, Docker" },
    { term: "Quality gate", value: "At least 90% test coverage on every change" },
  ],

  film: {
    src: "/media/fastpilot/fastpilot-film.mp4",
    poster: "/media/fastpilot/poster.jpg",
    title: "The FastPilot film, 58 seconds",
    notesHref: doc("docs/assets/film/README.md"),
    caption: "58 seconds, with sound; the words also appear in the picture.",
    music: {
      before: 'Music: "Easy Lemon" by Kevin MacLeod (',
      source: { label: "incompetech.com", url: "https://incompetech.com/music/royalty-free/" },
      between: "), ",
      licence: { label: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" },
      after: ", shortened and mixed with speech.",
    },
    transcript: {
      summary: "Read the film: what it says and shows",
      onScreen: "On screen:",
      end: "Music plays under the voice.",
      scenes: [
        {
          says: "Your app needs to accept large file uploads. Simple question. Scattered answer.",
          shows:
            'A small robot pilot asks "How do I handle large uploads?" Browser tabs pile up around it: two official docs pages and several GitHub threads.',
        },
        {
          says: "One docs page shows how to receive the file. Another shows how to limit its size. And saving it piece by piece? That's in a GitHub discussion.",
          shows:
            "The pilot flies between three floating islands and takes one piece from each: `UploadFile` from the page Request Files, `max_body_size` from Request Body Limits, and `copyfileobj` from GitHub discussion 8209.",
        },
        {
          says: "FastPilot puts the docs, example code and GitHub threads into one library, and searches it two ways: by meaning and by keyword.",
          shows:
            'Rows of pages stand in three groups: official docs, example code and GitHub threads. Two signs light up: "By meaning" and "By keyword".',
        },
        {
          says: "Ask once, and one answer brings the pieces together. The sources sit underneath, so you can check it.",
          shows:
            'A page called "One answer" fills with the three pieces, marked [1], [2] and [5]. Their sources appear below it.',
        },
        {
          says: "Agent mode writes an example and runs it. If something breaks, it reads the error and tries again.",
          shows:
            "The steps Plan, Retrieve, Write, Run and Fix light up beside the code. The first run ends with `exit 1` and `UnboundLocalError`. The line `nonlocal received_bytes` is added, and the next run ends with `exit 0`, Valid: 200 and Oversized: 413.",
        },
        {
          says: "That code runs sealed in: no network, no keys, and a clean-up after every run.",
          shows:
            'The code sits in a glass box. Signs that say "Network" and "Keys" stay outside, and the box is swept clean.',
        },
        {
          says: "One click sends it to the Playground. Change it, run it, and see what happens.",
          shows:
            'A recording of the real Playground, partly sped up. The limit is changed to 10 bytes. The new run shows Valid: 200, then Oversized: 413 with "Maximum upload size is 10 bytes".',
        },
        {
          says: "FastPilot. Learn FastAPI, fast.",
          shows:
            "The tabs stack into one pile beside the name FastPilot and the address fastpilot.olaheavy.dev.",
        },
      ],
    },
  },

  figuresHeading: "What the tests say",
  figures: [
    {
      value: "7 → 9/10",
      text: "Agent tasks solved, first try against after fixing its own errors. 5 December 2026, with the model used then.",
      source: { label: "See the results", url: `${repo}#results`, page: readme },
    },
    {
      value: "0.900",
      text: "Share of claims backed by a source, as scored by an AI judge (1 is all of them). 28 December 2026, the model live since that day, 12 questions asked three times each.",
      source: { label: "See the comparison", url: `${repo}#results`, page: readme },
    },
    {
      value: "0 × 5xx",
      text: "No server errors with 8 simulated visitors at once, each asking 3 questions, beside 2 agent runs. June 2026.",
      source: { label: "See the load test", url: `${repo}#results`, page: readme },
    },
  ],

  run: {
    heading: "A real run, start to finish",
    intro:
      "The Agent wrote and ran this on the live site on 29 December 2026. It worked the first time. The film shows a failed run first: for that, one line was removed.",
    source: {
      label: "What is real in the film",
      url: `${doc("docs/assets/film/README.md")}#what-is-real`,
      page: "FastPilot film, viewer notes",
    },
    taskHeading: "The task",
    task: "Write an upload endpoint that counts the bytes as they arrive and returns 413 over a limit, with a test that calls it.",
    steps: [
      "Planned the example",
      "Found passages in the FastAPI docs and GitHub",
      "Wrote the code, with its sources in the comments",
    ],
    result: "Ran it in the sealed runner: exit 0",
    codeLabel: "The Agent's code and its output",
    // The Agent's own lines, from tools/demo/film/upload_example.py in FastPilot's repository.
    code: [
      line(k("async def"), t(" counting_receive():")),
      line(t("    "), k("nonlocal"), t(" received_bytes")),
      line(t("    message = "), k("await"), t(" receive()")),
      line(t("    "), k("if"), t(" message["), s('"type"'), t("] == "), s('"http.request"'), t(":")),
      line(c("        # [3] describes enforcing a body limit by counting bytes read,")),
      line(c("        # including when a request body arrives in multiple chunks.")),
      marked(t("        received_bytes += len(message.get("), s('"body"'), t(", "), s('b""'), t("))")),
      marked(t("        "), k("if"), t(" received_bytes > self.max_bytes:")),
      marked(t("            "), k("raise"), t(" UploadTooLarge")),
      line(t("    "), k("return"), t(" message")),
    ],
    output: [
      "Valid: 200 {'received_bytes': 64}",
      "Oversized: 413 {'detail': 'Maximum upload size is 64 bytes'}",
    ],
  },

  story: {
    heading: "Follow one question through the system",
    intro: "What happens after someone asks how to handle a large file upload.",
    diagramLabel:
      "FastPilot's parts: your browser, the backend, a saved-answer store, the search index, the language model and the sealed runner",
    steps: [
      {
        title: "You ask",
        text: "The question goes from the page to the backend. If someone asked nearly the same thing in the last day, the saved answer comes back at once.",
        question: "How do I handle large file uploads in FastAPI without running out of memory?",
      },
      {
        title: "It searches two ways",
        text: "Once by meaning and once by keyword. The two lists are joined, and a second model puts the ten best passages first.",
      },
      {
        title: "It answers with sources",
        text: "The model writes from those ten passages. This answer's three main parts came from two docs pages and a GitHub discussion, marked [1], [2] and [5]. If the model fails before its first word, another company's model takes over.",
      },
      {
        title: "The Agent runs the code",
        text: "Generated code runs in a separate container with no network and no keys. If it breaks, the Agent reads the error and tries again, up to twice.",
      },
      {
        title: "You change it",
        text: "The code opens in the Playground. You edit it and run it in the same sealed container, away from the keys and the data.",
      },
    ] as readonly { title: string; text: string; question?: string }[],
  },

  gates: {
    heading: "How strangers' code is kept contained",
    intro: "A filter on imports can be got round, so it is not the protection. The container is.",
    items: [
      {
        title: "No network",
        text: "The container has no network at all. The backend reaches it through a local socket.",
      },
      { title: "No keys", text: "The keys for the models and the database stay in the backend." },
      {
        title: "Read-only",
        text: "Only small temporary folders can be written to, and each run's files are removed.",
      },
      {
        title: "Hard limits",
        text: "Each run has its own user and limits on processor, memory, processes and time.",
      },
    ],
  },

  decisionsHeading: "Two decisions the numbers made",
  decisions: [
    {
      title: "Change the embedding model",
      text: "The first model read only the start of long passages, so part of the library would be silently lost. Both models compared on the same passages, May 2026.",
      source: {
        label: "See the measurements",
        url: doc("docs/chunking-strategy.md"),
        page: "FastPilot chunking strategy",
      },
      bars: [
        { label: "First model (BGE)", value: "9.3% cut short", share: 9.3, chosen: false },
        { label: "Voyage-4-lite", value: "None", share: 0, chosen: true },
      ],
    },
    {
      title: "Add a second look at the results",
      text: "Reranking nearly doubled the score an AI judge gave in our own comparison of 12 questions, in May 2026. Routing each question through another model found exact files better, but scored lower overall and took about 34 seconds, so it was left out.",
      source: {
        label: "See the comparison",
        url: doc("docs/retrieval-strategy.md"),
        page: "FastPilot retrieval strategy",
      },
      bars: [
        // 22 of 43 points: both bars share one scale.
        { label: "Search only", value: "22 points", share: (22 / 43) * 100, chosen: false },
        { label: "Search, then rerank", value: "43 points", share: 100, chosen: true },
      ],
    },
  ],
} as const;
