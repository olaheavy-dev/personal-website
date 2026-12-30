import type { ReactNode } from "react";
import type { Source } from "@/lib/lab/fastpilot";

// The small pieces every section of a case study shares. Server components.

/** A titled section of the page, named by its heading. */
export function StudySection({
  id,
  heading,
  intro,
  children,
}: {
  id: string;
  heading: string;
  intro?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="mx-auto w-full max-w-wide px-(--gutter)">
      <h2 id={id} tabIndex={-1} className="text-display-sm">
        {heading}
      </h2>
      {intro ? <p className="mt-3 max-w-content text-text-secondary">{intro}</p> : null}
      <div className="mt-7">{children}</div>
    </section>
  );
}

/** The link to where a figure or claim comes from (decision 0005). It opens in a new tab. */
export function SourceLink({ source }: { source: Source }) {
  return (
    <a
      href={source.url}
      target="_blank"
      rel="noopener"
      className="whitespace-nowrap text-text-link underline decoration-1 underline-offset-4 hover:no-underline"
    >
      {source.label}
      <span className="sr-only"> ({source.page}, opens in a new tab)</span>
    </a>
  );
}

/** Text whose `backticked` parts are code. */
export function InlineCode({ text }: { text: string }) {
  return text.split("`").map((part, index) =>
    index % 2 === 1 ? (
      <code key={index} className="font-mono text-sm text-text-primary">
        {part}
      </code>
    ) : (
      part
    ),
  );
}
