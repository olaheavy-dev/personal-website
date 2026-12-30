# Page 4 Design Review: FastPilot case study (`/lab/fastpilot`)

- **Status:** Approved v4 (owner, 30 Dec 2026). It replaces v3 (13 Dec 2026).
- **Issues:** [#161](https://github.com/olaheavy-dev/personal-website/issues/161), epic [#184](https://github.com/olaheavy-dev/personal-website/issues/184), route decision [#175](https://github.com/olaheavy-dev/personal-website/issues/175)
- **Exact words and layout:** [`mockup.html`](./mockup.html) (its film and poster are not in this folder). Build plan: [`PLAN.md`](./PLAN.md).

## Why v4

The page needed the finished 58 second film. Checking v3 against FastPilot as it is today also found claims that break the claims policy (decision 0005):

| In v3                                                      | Problem                                                                                                                                          | In v4                                                |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| Agent panel: "3 passed in 0.14s", "3/3 passed", pytest     | That run never happened, and the Agent does not use pytest: success is `exit 0`                                                                  | The real run of 29 Dec 2026: its code and its output |
| "Tree-sitter AST" ended the 27.9% truncation               | FastPilot's [chunking notes](https://github.com/olaheavy-dev/fastpilot/blob/main/docs/chunking-strategy.md) credit the change of embedding model | "Change the embedding model"                         |
| A bar chart of points won against seconds of delay         | The two bars measure different things                                                                                                            | 22 against 43 points, without and with reranking     |
| Gemini, "213 passing tests", the 20.5 s cut, the Loom demo | Out of date                                                                                                                                      | No model names, the 90% coverage gate only, the film |
| Links to the Vestagraph and Layover case studies           | Those pages do not exist                                                                                                                         | Each link appears when its page is live              |

## The owner's decisions (30 Dec 2026)

| Decision | Answer                                                                                    |
| -------- | ----------------------------------------------------------------------------------------- |
| Film     | "Top, plus a real run (Recommended)" (over "Top, film only" and "Own section lower down") |
| Motion   | "GSAP scroll story" (over "Gentle fades, no GSAP (Recommended)")                          |
| Page     | "Approve it (Recommended)" (over "Approve, add the menu" and "Change something first")    |
| Package  | "Approve for this page (Recommended)" (over "Scroll story without GSAP")                  |
| Label    | No AI label on the film (29 Dec 2026)                                                     |

## Goals

- A visitor understands FastPilot in about a minute, then sees proof of it.
- Every figure shows its date and conditions and links to its source.
- The page is complete without JavaScript, without motion and on a phone.

**Not in scope:** the `/lab` page (#190), the Home cards (#186), and case studies for Vestagraph and Layover. **It has failed if** it shows a result nobody can check, or if the scroll story makes the page slow or hard to leave.

## The page

1. **Hero:** title, one sentence, "Try FastPilot" and "See the code", and three facts (role, built with, quality gate).
2. **The film:** poster first; it loads only when the visitor presses play. Below it, the music credit (CC BY 4.0) and the film's words as text.
3. **What the tests say:** `7 → 9/10`, `0.900`, `0 × 5xx`.
4. **A real run, start to finish:** the task, four steps, the part of the code that matters, and the real output.
5. **Follow one question through the system:** the scroll story, five steps: You ask, It searches two ways, It answers with sources, The Agent runs the code, You change it.
6. **How strangers' code is kept contained:** no network, no keys, read-only, hard limits.
7. **Two decisions the numbers made:** the embedding model, and reranking.

## The scroll story

| Visitor                                           | What happens                                                                                          |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Screen at least 861 px wide and 600 px high       | The section stays still while five steps play forward and back with the scroll. The diagram lights up |
| Smaller screen from 601 px                        | All five steps as text, with the finished diagram                                                     |
| Phone, up to 600 px                               | The five steps on the site's dotted route. No diagram: its text would be too small                    |
| Reduced motion, no JavaScript, or GSAP not loaded | The still version for that width                                                                      |

## Sources

| Claim                                                    | Source                                                                                                          |
| -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| 7 of 10, then 9 of 10 (5 Dec 2026, the model used then)  | [FastPilot README, Results](https://github.com/olaheavy-dev/fastpilot#results)                                  |
| 0.900 (28 Dec 2026, 12 questions, three times each)      | The same README, the model comparison                                                                           |
| 0 × 5xx (8 sessions, 2 agents, 24 answers at once, June) | The same README, Results                                                                                        |
| The Agent's run                                          | [`upload_example.py`](https://github.com/olaheavy-dev/fastpilot/blob/main/tools/demo/film/upload_example.py)    |
| Two docs pages and a GitHub discussion                   | [`live-answer.md`](https://github.com/olaheavy-dev/fastpilot/blob/main/tools/demo/film/live-answer.md)          |
| 27.9% cut short, then none                               | [`chunking-strategy.md`](https://github.com/olaheavy-dev/fastpilot/blob/main/docs/chunking-strategy.md)         |
| 22 and 43 points; about 34 seconds for the router        | [`retrieval-strategy.md`](https://github.com/olaheavy-dev/fastpilot/blob/main/docs/retrieval-strategy.md)       |
| The runner's limits                                      | [`docker-compose.prod.yml`](https://github.com/olaheavy-dev/fastpilot/blob/main/deploy/docker-compose.prod.yml) |

## Approaches

- **Film on top, then a real run (picked):** the idea first, the proof next.
- **Film only:** less to build, but no real code on the page.
- **Film lower down:** nearest to v3, but many visitors would not reach it.

## Renders

The mockup, still version, without the site's header and footer: 1440 ([light](./renders/after-1440-light.webp), [dark](./renders/after-1440-dark.webp)), first screen ([light](./renders/after-1440-atf-light.webp), [dark](./renders/after-1440-atf-dark.webp)), 768 ([light](./renders/after-768-light.webp), [dark](./renders/after-768-dark.webp)), 390 ([light](./renders/after-390-light.webp), [dark](./renders/after-390-dark.webp)). The scroll story's five steps: [light](./renders/after-story-light.webp), [dark](./renders/after-story-dark.webp).
