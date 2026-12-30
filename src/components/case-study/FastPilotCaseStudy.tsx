import { fastpilotStudy as study } from "@/lib/lab/fastpilot";
import { AgentRun } from "./AgentRun";
import { Decisions } from "./Decisions";
import { FilmPlayer } from "./FilmPlayer";
import { InlineCode } from "./parts";
import { MeasuredFigures } from "./MeasuredFigures";
import { QuestionStory } from "./QuestionStory";
import { RunnerGates } from "./RunnerGates";

const { film } = study;
const button =
  "inline-flex min-h-11 items-center rounded-full border px-6 py-3 font-medium transition-colors duration-150";
const textLink = "text-text-link underline decoration-1 underline-offset-4 hover:no-underline";

/**
 * FastPilot's case study (docs/design-review/case-study/REVIEW.md). Complete without JavaScript
 * and without motion. The only props are the two links the database holds.
 */
export function FastPilotCaseStudy({ liveUrl, repoUrl }: { liveUrl: string | null; repoUrl: string }) {
  const { music, transcript } = film;
  return (
    <main id="main" className="flex flex-col gap-(--section-gap)">
      <div className="mx-auto w-full max-w-wide px-(--gutter) pt-10 md:pt-14">
        <header className="grid gap-7 stage:grid-cols-[2fr_1fr] stage:items-end stage:gap-12">
          <div>
            <h1 className="text-display-md">{study.title}</h1>
            <p className="mt-4 max-w-(--max-width-lead) text-md leading-relaxed text-text-secondary">
              {study.intro}
            </p>
            <p className="mt-5 flex flex-wrap gap-2">
              {liveUrl ? (
                <a
                  href={liveUrl}
                  className={`${button} border-accent-primary bg-accent-primary text-text-inverse hover:bg-accent-primary-hover`}
                >
                  {study.links.live}
                </a>
              ) : null}
              <a
                href={repoUrl}
                className={`${button} border-border-pill hover:border-border-strong hover:bg-bg-secondary`}
              >
                {study.links.code}
              </a>
            </p>
          </div>
          <dl className="divide-y divide-border-primary rounded-lg border border-border-primary bg-bg-elevated px-5 py-1.5">
            {study.facts.map(({ term, value }) => (
              <div key={term} className="py-3">
                <dt className="text-sm text-text-tertiary">{term}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </header>

        <div className="mt-10">
          <FilmPlayer src={film.src} poster={film.poster} title={film.title} notesHref={film.notesHref} />
        </div>
        <p className="mt-3 max-w-content text-sm text-text-secondary">
          {film.caption} {music.before}
          <a href={music.source.url} className={textLink}>
            {music.source.label}
          </a>
          {music.between}
          <a href={music.licence.url} className={textLink}>
            {music.licence.label}
          </a>
          {music.after}
        </p>
        <details className="mt-1 max-w-content">
          <summary className="cursor-pointer py-3 font-semibold">{transcript.summary}</summary>
          <ol className="list-decimal space-y-4 pl-6 text-text-secondary">
            {transcript.scenes.map(({ says, shows }) => (
              <li key={says}>
                <p>&quot;{says}&quot;</p>
                <p className="mt-1">
                  <strong className="font-semibold">{transcript.onScreen}</strong> <InlineCode text={shows} />
                </p>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-text-secondary">{transcript.end}</p>
        </details>
      </div>

      <MeasuredFigures />
      <AgentRun />
      <QuestionStory />
      <RunnerGates />
      <Decisions />
    </main>
  );
}
