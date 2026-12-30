import { fastpilotStudy as study } from "@/lib/lab/fastpilot";
import { SourceLink, StudySection } from "./parts";

/** The measured results, each with its date, its conditions and its source. */
export function MeasuredFigures() {
  return (
    <StudySection id="tests" heading={study.figuresHeading}>
      <ul className="grid border-y border-t-border-strong border-b-border-primary stage:grid-cols-3">
        {study.figures.map(({ value, text, source }) => (
          <li
            key={value}
            className="border-border-primary py-5 not-first:border-t stage:pr-6 stage:not-first:border-t-0 stage:not-first:border-l stage:not-first:pl-6"
          >
            <p className="font-display text-display-md leading-display whitespace-nowrap">{value}</p>
            <p className="mt-2 text-text-secondary">
              {text} <SourceLink source={source} />
            </p>
          </li>
        ))}
      </ul>
    </StudySection>
  );
}
