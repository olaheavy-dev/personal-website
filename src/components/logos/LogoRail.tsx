import { SectionLabel } from "@/components/home/SectionLabel";
import { LogoMark } from "@/components/logos/LogoMark";
import { railItems, type Logo } from "@/lib/logos";

function Cell({ logo }: { logo: Logo }) {
  return (
    <li className="logo-cell" data-logo-cell={logo.slug}>
      <LogoMark logo={logo} />
      <span className="sr-only">{logo.name}</span>
    </li>
  );
}

// Server component, no interaction: the logos are not links, take no focus and do not move.
// role="list" keeps the list semantics in Safari, which drops them when list-style is none.
export function LogoRail() {
  return (
    <section id="shipped" aria-labelledby="shipped-title" className="mx-auto w-full max-w-wide px-(--gutter)">
      <div className="border-y border-border-secondary py-6">
        <SectionLabel id="shipped-title">Where I&apos;ve shipped</SectionLabel>
        <ul role="list" className="logo-rail mt-6">
          {railItems.map((item) =>
            item.kind === "logo" ? (
              <Cell key={item.logo.slug} logo={item.logo} />
            ) : (
              <li key={item.via.slug} className="logo-group">
                <div className="logo-group-label label-mono">
                  {/* Read once as "via Deimos"; the word and the mark are only the picture of it. */}
                  <span className="sr-only">{item.label}</span>
                  <span aria-hidden="true">via</span>
                  <LogoMark logo={item.via} />
                </div>
                <ul role="list" className="logo-group-list">
                  {item.logos.map((logo) => (
                    <Cell key={logo.slug} logo={logo} />
                  ))}
                </ul>
              </li>
            ),
          )}
        </ul>
      </div>
    </section>
  );
}
