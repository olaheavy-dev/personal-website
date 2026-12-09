import { LogoMark } from "@/components/logos/LogoMark";
import { TicketEyebrow } from "@/components/ticket/TicketEyebrow";
import { SectionLabel } from "@/components/home/SectionLabel";
import { MetricChip } from "@/components/ticket/MetricChip";
import { Ticket } from "@/components/ticket/Ticket";
import { getFlags } from "@/lib/db/queries/flags";
import { getStops } from "@/lib/db/queries/stops";
import { getViewer } from "@/lib/flags/visibility";
import { buildSelectedStops, type SelectedStopsModel } from "@/lib/home/selected-stops";
import { logoBySlug } from "@/lib/logos";
import { ArrowRight } from "@/components/site/ArrowRight";

// Home section 4: depth on the three strongest proofs, from the database (stops.summary and
// each stop's first sourced outcome). The text lives in the database so the owner can edit it
// without a deploy (issue #9). A read that fails, an empty answer or flags that hide a page
// are all handled in buildSelectedStops, which returns nothing to show.

export function SelectedStopsView({ model }: { model: SelectedStopsModel }) {
  return (
    <section
      id="selected-stops"
      aria-labelledby="selected-stops-title"
      className="mx-auto w-full max-w-wide px-(--gutter)"
    >
      <SectionLabel id="selected-stops-title">Selected work</SectionLabel>
      <ul role="list" className="mt-6 grid gap-8 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {model.tickets.map((ticket, index) => {
          const logo = logoBySlug(ticket.slug);
          return (
            <li
              key={ticket.slug}
              className={`flex ${index === 0 ? "md:col-span-2 lg:col-span-1" : ""}`.trim()}
            >
              <Ticket
                {...(ticket.href ? { href: ticket.href } : {})}
                surface="soft"
                title={ticket.title}
                headingLevel={3}
                eyebrow={<TicketEyebrow {...ticket.eyebrow} reserveFrom={index === 0 ? "lg" : "md"} />}
                mark={logo ? <LogoMark logo={logo} /> : undefined}
                className="w-full"
                bodyPadding="flex-1 px-6 pt-5 pb-5"
                stub={
                  ticket.outcome ? (
                    <div className="flex min-h-18 items-center">
                      <MetricChip
                        value={ticket.outcome.figure}
                        label={ticket.outcome.description}
                        source={ticket.outcome.source}
                        attribution={ticket.outcome.scope === "company" ? ticket.outcome.attribution : null}
                      />
                    </div>
                  ) : undefined
                }
              >
                {ticket.summary ? (
                  <p className="mt-2 text-sm leading-relaxed text-text-secondary">{ticket.summary}</p>
                ) : null}
              </Ticket>
            </li>
          );
        })}
      </ul>
      {model.routeLink ? (
        <p className="mt-6 md:flex md:justify-end">
          <a
            href={model.routeLink}
            className="group inline-flex min-h-11 items-center gap-2 rounded-full border border-border-pill px-5 text-sm font-medium text-text-primary transition-colors duration-150 hover:border-border-strong hover:bg-bg-secondary"
          >
            <span>See all work</span>
            <ArrowRight className="text-lilac-text transition-transform duration-150 ease-out-expo group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0" />
          </a>
        </p>
      ) : null}
    </section>
  );
}

export async function SelectedStops() {
  const [stops, flags, viewer] = await Promise.all([getStops(), getFlags(), getViewer()]);
  const model = buildSelectedStops(stops, flags, viewer);
  return model ? <SelectedStopsView model={model} /> : null;
}
