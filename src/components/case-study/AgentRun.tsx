import { fastpilotStudy, type CodeToken } from "@/lib/lab/fastpilot";
import { SourceLink, StudySection } from "./parts";

const { run } = fastpilotStudy;
const tokenClass: Record<NonNullable<CodeToken["kind"]>, string> = {
  keyword: "text-code-keyword",
  string: "text-code-string",
  comment: "text-code-comment",
};
const stepClass = "rounded-md border px-3.5 py-2.5";

/** One recorded run of the Agent: its task, its steps, the code that matters and the real output. */
export function AgentRun() {
  return (
    <StudySection
      id="run"
      heading={run.heading}
      intro={
        <>
          {run.intro} <SourceLink source={run.source} />
        </>
      }
    >
      <div className="grid overflow-hidden rounded-lg border border-border-primary bg-bg-elevated stage:grid-cols-[2fr_3fr]">
        <div className="p-6">
          <h3 className="text-lg">{run.taskHeading}</h3>
          <p className="mt-2 text-text-secondary">{run.task}</p>
          <ol className="mt-5 grid gap-2.5">
            {run.steps.map((step) => (
              <li key={step} className={`${stepClass} border-border-primary`}>
                {step}
              </li>
            ))}
            <li className={`${stepClass} border-teal bg-teal-soft font-semibold`}>{run.result}</li>
          </ol>
        </div>
        {/* The code can be wider than the box, so the keyboard must be able to scroll it.
            Its focus ring is drawn inside, because the rounded frame would cut it off. */}
        <div
          role="region"
          aria-label={run.codeLabel}
          tabIndex={0}
          className="min-w-0 overflow-x-auto bg-code-bg p-5 font-mono text-sm leading-relaxed text-code-text [--shadow-focus:var(--shadow-focus-code)]"
        >
          <pre className="w-max min-w-full">
            <code>
              {run.code.map(({ tokens, highlight }, index) => (
                <span key={index} className={highlight ? "block bg-code-highlight" : "block"}>
                  {tokens.map(({ text, kind }, part) => (
                    <span key={part} className={kind && tokenClass[kind]}>
                      {text}
                    </span>
                  ))}
                </span>
              ))}
            </code>
          </pre>
          <pre className="mt-4 w-max min-w-full border-t border-code-border pt-4 text-code-output">
            <samp>{run.output.join("\n")}</samp>
          </pre>
        </div>
      </div>
    </StudySection>
  );
}
