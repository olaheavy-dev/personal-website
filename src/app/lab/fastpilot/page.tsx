import type { Metadata } from "next";
import { FastPilotCaseStudy } from "@/components/case-study/FastPilotCaseStudy";
import { getLabProjects } from "@/lib/db/queries/lab";
import { gatePage } from "@/lib/flags/gate";
import { fastpilotStudy } from "@/lib/lab/fastpilot";

// Two flags, both needed: the Lab, and this case study. Gated twice on purpose (decision 0018):
// generateMetadata keeps a hidden page's own title out of the 404, and the body renders the 404.
async function gate() {
  await gatePage("page.lab");
  await gatePage("case.fastpilot");
}

export async function generateMetadata(): Promise<Metadata> {
  await gate();
  return {
    title: fastpilotStudy.metaTitle,
    description: fastpilotStudy.intro,
    alternates: { canonical: "/lab/fastpilot" },
  };
}

export default async function FastPilotPage() {
  await gate();
  // If the projects cannot be read, only "Try FastPilot" is missing: the words live in the code.
  const projects = await getLabProjects();
  const project = projects.ok ? projects.data.find(({ slug }) => slug === "fastpilot") : undefined;
  return (
    <FastPilotCaseStudy
      liveUrl={project?.liveUrl ?? null}
      repoUrl={project?.repoUrl ?? fastpilotStudy.repoUrl}
    />
  );
}
