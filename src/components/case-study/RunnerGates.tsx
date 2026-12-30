import { fastpilotStudy } from "@/lib/lab/fastpilot";
import { StudySection } from "./parts";

const { gates } = fastpilotStudy;

/** What stops visitors' code from reaching anything that matters. */
export function RunnerGates() {
  return (
    <StudySection id="contained" heading={gates.heading} intro={gates.intro}>
      <ul className="grid rounded-lg border-2 border-dashed border-teal steps:grid-cols-2 stage:grid-cols-4">
        {gates.items.map(({ title, text }) => (
          <li key={title} className="border-border-primary p-5 stage:not-first:border-l">
            <h3 className="text-lg">{title}</h3>
            <p className="mt-2 text-text-secondary">{text}</p>
          </li>
        ))}
      </ul>
    </StudySection>
  );
}
