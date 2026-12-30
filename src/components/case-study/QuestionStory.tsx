import { fastpilotStudy } from "@/lib/lab/fastpilot";
import { StoryDiagram } from "./StoryDiagram";
import { StoryMotion } from "./StoryMotion";
import { StudySection } from "./parts";

const { story } = fastpilotStudy;

// The still version, which is the whole story for everyone: five steps beside the finished
// diagram, and on phones the steps alone on the site's dotted route (the diagram's text would be
// too small). On large screens StoryMotion adds the scroll story: story-timeline.ts sets
// `data-pinned` on its root, and the `group-data-pinned/story:` classes here hold the stage still
// below the header, with every step in the same grid cell and one of them showing. (No CSS
// `translate` on a step: GSAP takes that property over when it moves one.)
export function QuestionStory() {
  return (
    <StudySection id="story" heading={story.heading} intro={story.intro}>
      <StoryMotion>
        <a
          href="#contained"
          className="hidden min-h-11 items-center text-text-link underline underline-offset-4 group-data-pinned/story:inline-flex hover:no-underline"
        >
          {story.skip}
        </a>
        <div
          data-track=""
          className="group-data-pinned/story:h-[calc(100svh-var(--nav-height)+var(--story-scroll))]"
        >
          <div
            data-stage=""
            className="grid items-center gap-5 group-data-pinned/story:sticky group-data-pinned/story:top-(--nav-height) group-data-pinned/story:h-[calc(100svh-var(--nav-height))] stage:grid-cols-[9fr_16fr] stage:gap-10"
          >
            <div>
              <div className="hidden gap-1.5 group-data-pinned/story:flex" aria-hidden="true">
                {story.steps.map(({ title }) => (
                  <span key={title} className="h-1 flex-1 overflow-hidden rounded-full bg-bg-tertiary">
                    <span data-bar="" className="block h-full origin-left bg-route-active" />
                  </span>
                ))}
              </div>
              <ol className="ml-2 grid gap-7 border-l-3 border-dotted border-route-active pl-7 group-data-pinned/story:mt-5 group-data-pinned/story:items-center steps:ml-0 steps:border-l-0 steps:pl-0">
                {story.steps.map(({ title, text, question }) => (
                  <li
                    key={title}
                    data-step=""
                    className="relative group-data-pinned/story:col-start-1 group-data-pinned/story:row-start-1 before:absolute before:top-1 before:-left-(--story-pin-offset) before:size-(--story-pin-size) before:rounded-full before:border-2 before:border-border-strong before:bg-route-pin steps:before:hidden"
                  >
                    <h3 className="text-lg lg:group-data-pinned/story:text-display-sm">{title}</h3>
                    <p className="mt-2 text-text-secondary lg:group-data-pinned/story:text-md">{text}</p>
                    {question ? (
                      <p className="mt-3.5 w-fit rounded-md bg-lilac-soft px-3 py-2">{question}</p>
                    ) : null}
                  </li>
                ))}
              </ol>
            </div>
            <div className="story-map hidden rounded-lg border border-border-primary bg-bg-secondary p-2.5 steps:block">
              <StoryDiagram />
            </div>
          </div>
        </div>
      </StoryMotion>
    </StudySection>
  );
}
