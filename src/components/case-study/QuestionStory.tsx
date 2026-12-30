import { fastpilotStudy } from "@/lib/lab/fastpilot";
import { StoryDiagram } from "./StoryDiagram";
import { StudySection } from "./parts";

const { story } = fastpilotStudy;

// The still version, which is the whole story for everyone: five steps beside the finished
// diagram, and on phones the steps alone on the site's dotted route (the diagram's text would be
// too small). The data attributes are for the scroll story that large screens add.
export function QuestionStory() {
  return (
    <StudySection id="story" heading={story.heading} intro={story.intro}>
      <div data-story="">
        <div className="grid items-center gap-5 stage:grid-cols-[9fr_16fr] stage:gap-10">
          <div className="relative">
            <div className="hidden" aria-hidden="true">
              {story.steps.map(({ title }) => (
                <span key={title} data-bar="" />
              ))}
            </div>
            <ol className="ml-2 grid gap-7 border-l-3 border-dotted border-route-active pl-7 steps:ml-0 steps:border-l-0 steps:pl-0">
              {story.steps.map(({ title, text, question }) => (
                <li
                  key={title}
                  data-step=""
                  className="relative before:absolute before:top-1 before:-left-(--story-pin-offset) before:size-(--story-pin-size) before:rounded-full before:border-2 before:border-border-strong before:bg-route-pin steps:before:hidden"
                >
                  <h3 className="text-lg">{title}</h3>
                  <p className="mt-2 text-text-secondary">{text}</p>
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
    </StudySection>
  );
}
