import { fastpilotStudy as study } from "@/lib/lab/fastpilot";
import { SourceLink, StudySection } from "./parts";

/** Two choices and the measurements behind them. The numbers are text; the bars repeat them. */
export function Decisions() {
  return (
    <StudySection id="decisions" heading={study.decisionsHeading}>
      <div className="grid gap-10 stage:grid-cols-2">
        {study.decisions.map(({ title, text, source, bars }) => (
          <div key={title}>
            <h3 className="text-lg">{title}</h3>
            <p className="mt-2 text-text-secondary">
              {text} <SourceLink source={source} />
            </p>
            <ul>
              {bars.map(({ label, value, share, chosen }) => (
                <li key={label} className="mt-4">
                  <p className="flex justify-between gap-4">
                    <span>{label}</span>
                    <strong className="font-semibold">{value}</strong>
                  </p>
                  {/* At least a sliver, so "None" still reads as a bar at zero. */}
                  <span
                    aria-hidden="true"
                    className={`mt-1 block h-5 min-w-1 rounded-sm ${chosen ? "bg-teal" : "bg-text-tertiary"}`}
                    style={{ width: `${share}%` }}
                  />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </StudySection>
  );
}
