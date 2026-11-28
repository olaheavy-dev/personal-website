import type { Scene } from "./manifest";

// Stand-ins for the two manifest entries (part A), so `remotion studio` and `remotion still` work
// before the real manifest is wired in. A final render passes the real scene as input props.
export const previewRetrieval: Scene = {
  name: "05-retrieval",
  kind: "explainer",
  start: null,
  end: null,
  done: null,
  audio: "",
  seconds: 22.15,
  text: "",
  caption: "",
};

export const previewRunner: Scene = {
  ...previewRetrieval,
  name: "08-runner",
  seconds: 11.69,
};

export const previewCorpus: Scene = {
  ...previewRetrieval,
  name: "04b-corpus",
  seconds: 10.72,
};

export const previewQuality: Scene = {
  ...previewRetrieval,
  name: "05b-quality",
  seconds: 7.48,
};
