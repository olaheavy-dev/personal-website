import { act, createEvent, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Activity } from "react";
import { renderToString } from "react-dom/server";
import { FilmPlayer } from "./FilmPlayer";

const props = {
  src: "/media/fastpilot/fastpilot-film.mp4",
  poster: "/media/fastpilot/poster.jpg",
  title: "The FastPilot film, 58 seconds",
  notesHref: "https://example.com/notes",
};
const playName = "Play the film, 58 seconds, with sound";
const film = () => document.querySelector("video");

let play: ReturnType<typeof vi.fn<() => Promise<void>>>;
let pause: ReturnType<typeof vi.fn<() => void>>;

// jsdom has no media playback, so the two methods the player calls are stand ins.
beforeEach(() => {
  play = vi.fn(() => Promise.resolve());
  pause = vi.fn();
  vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(play);
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(pause);
});
afterEach(() => vi.restoreAllMocks());

describe("FilmPlayer", () => {
  it("sends a poster and a plain link to the film, and no video element", () => {
    const html = renderToString(<FilmPlayer {...props} />);
    expect(html).toContain(`href="${props.src}"`);
    expect(html).toContain(`src="${props.poster}"`);
    expect(html).not.toMatch(/<video|<source/);
  });

  it("plays the film in place on a click, with controls and the focus", async () => {
    render(<FilmPlayer {...props} />);
    await userEvent.click(screen.getByRole("link", { name: playName }));
    const video = film()!;
    expect(video).toHaveAttribute("src", props.src);
    expect(video).toHaveAttribute("controls");
    expect(video).toHaveAttribute("playsinline");
    expect(video).toHaveAccessibleName(props.title);
    expect(video).toHaveFocus();
    expect(play).toHaveBeenCalledOnce();
    expect(screen.queryByRole("link", { name: playName })).toBeNull();
  });

  it.each([{ metaKey: true }, { ctrlKey: true }, { shiftKey: true }])(
    "leaves a click with %o to the browser",
    (modifier) => {
      render(<FilmPlayer {...props} />);
      const link = screen.getByRole("link", { name: playName });
      const click = createEvent.click(link, modifier);
      fireEvent(link, click);
      expect(click.defaultPrevented).toBe(false);
      expect(film()).toBeNull();
    },
  );

  it("keeps the controls when the browser refuses to start the film", async () => {
    play.mockRejectedValue(new DOMException("blocked", "NotAllowedError"));
    render(<FilmPlayer {...props} />);
    await userEvent.click(screen.getByRole("link", { name: playName }));
    expect(film()).toHaveAttribute("controls");
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("says so when the film cannot load, and lets the visitor try again", async () => {
    render(<FilmPlayer {...props} />);
    await userEvent.click(screen.getByRole("link", { name: playName }));
    fireEvent.error(film()!);
    expect(screen.getByRole("alert")).toHaveTextContent("The film did not load.");
    expect(screen.getByRole("link", { name: "Read the viewer notes" })).toHaveAttribute(
      "href",
      props.notesHref,
    );
    const again = screen.getByRole("link", { name: playName });
    expect(again).toHaveFocus();
    await userEvent.click(again);
    expect(film()).not.toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("leaves a visitor who has moved on where they are when the film breaks", async () => {
    render(
      <>
        <FilmPlayer {...props} />
        <button>Elsewhere</button>
      </>,
    );
    await userEvent.click(screen.getByRole("link", { name: playName }));
    screen.getByRole("button", { name: "Elsewhere" }).focus();
    fireEvent.error(film()!);
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Elsewhere" })).toHaveFocus();
  });

  it("pauses when its page is hidden, and does not start by itself when the page returns", async () => {
    const page = (mode: "visible" | "hidden") => (
      <Activity mode={mode}>
        <FilmPlayer {...props} />
      </Activity>
    );
    const { rerender } = render(page("visible"));
    await userEvent.click(screen.getByRole("link", { name: playName }));
    pause.mockClear();
    await act(async () => rerender(page("hidden")));
    expect(pause).toHaveBeenCalledOnce();
    await act(async () => rerender(page("visible")));
    expect(film()).not.toBeNull();
    expect(play).toHaveBeenCalledOnce();
  });
});
