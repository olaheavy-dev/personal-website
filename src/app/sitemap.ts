import type { MetadataRoute } from "next";
import { getFlags } from "@/lib/db/queries/flags";
import { visibleCaseStudies, visiblePages } from "@/lib/flags/registry";
import { getViewer } from "@/lib/flags/visibility";
import { site } from "@/lib/site";

// Home, and every page and case study whose flag is visible to the public. A page switched off drops out
// when the flags tag is revalidated, together with the navigation (decision 0018).
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [flags, viewer] = await Promise.all([getFlags(), getViewer()]);
  const paths = [
    ...visiblePages(flags, viewer).map((page) => page.href),
    ...visibleCaseStudies(flags, viewer),
  ];
  return [{ url: site.url }, ...paths.map((path) => ({ url: `${site.url}${path}` }))];
}
