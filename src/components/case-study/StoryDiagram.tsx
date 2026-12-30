import { fastpilotStudy } from "@/lib/lab/fastpilot";

// The system as one picture. Boxes carry the story step that lights them up (data-n) and lines
// theirs (data-s), both from 0 to 4: the scroll story reads them. Sizes are drawing units.

type Box = {
  step: number;
  x: number;
  y: number;
  width: number;
  height: number;
  title: string;
  lines: readonly string[];
  code?: string;
};

const boxes: readonly Box[] = [
  { step: 0, x: 20, y: 50, width: 170, height: 80, title: "Your browser", lines: ["Streamlit page"] },
  { step: 0, x: 290, y: 65, width: 190, height: 90, title: "Backend", lines: ["FastAPI"] },
  { step: 0, x: 290, y: 235, width: 190, height: 80, title: "Saved answers", lines: ["Redis"] },
  {
    step: 1,
    x: 530,
    y: 50,
    width: 170,
    height: 92,
    title: "Search",
    lines: ["Qdrant, then", "Voyage reranks"],
  },
  {
    step: 2,
    x: 530,
    y: 235,
    width: 170,
    height: 92,
    title: "Model",
    lines: ["Writes the answer;", "a backup waits"],
  },
  {
    step: 3,
    x: 480,
    y: 398,
    width: 196,
    height: 88,
    title: "Sealed runner",
    lines: ["Runs, then cleans up"],
  },
  {
    step: 4,
    x: 20,
    y: 398,
    width: 230,
    height: 110,
    title: "Playground",
    code: "MAX_UPLOAD_BYTES = 10",
    lines: ["Edit, run, see the result"],
  },
];

const wires: readonly { step: number; path: string; teal?: boolean }[] = [
  { step: 0, path: "M190 92H290" },
  { step: 0, path: "M385 155V235" },
  { step: 1, path: "M480 95H530" },
  { step: 2, path: "M480 130C520 130 505 280 530 280" },
  { step: 3, path: "M310 155C310 205 268 205 268 262V370C268 430 300 440 480 440", teal: true },
  { step: 4, path: "M120 398C120 260 180 138 290 138", teal: true },
];

const detail = "text-diagram-detail fill-text-secondary";

function BoxText({ box }: { box: Box }) {
  const x = box.x + 18;
  const top = box.y + 36;
  const firstLine = top + (box.code ? 54 : 23);
  return (
    <>
      <text x={x} y={top} className="fill-text-primary text-diagram-title font-semibold">
        {box.title}
      </text>
      {box.code ? (
        <text x={x} y={top + 28} className="fill-text-primary font-mono text-diagram-detail">
          {box.code}
        </text>
      ) : null}
      {box.lines.map((text, index) => (
        <text key={text} x={x} y={firstLine + index * 19} className={detail}>
          {text}
        </text>
      ))}
    </>
  );
}

export function StoryDiagram() {
  return (
    <svg
      viewBox="0 0 720 560"
      role="img"
      aria-label={fastpilotStudy.story.diagramLabel}
      className="block h-auto w-full"
    >
      {wires.map(({ path }) => (
        <path key={path} d={path} fill="none" strokeWidth={2.5} className="stroke-border-primary" />
      ))}
      {wires.map(({ step, path, teal }) => (
        <path
          key={path}
          data-s={step}
          d={path}
          fill="none"
          strokeWidth={4}
          className={teal ? "stroke-teal" : "stroke-route-active"}
        />
      ))}
      {boxes.map((box) => (
        <g key={box.title} data-n={box.step}>
          {box.step === 3 ? (
            <>
              <rect
                x={455}
                y={375}
                width={245}
                height={160}
                rx={20}
                fill="none"
                strokeWidth={2}
                strokeDasharray="7 6"
                className="stroke-teal"
              />
              <text x={473} y={521} className={detail}>
                No network, no keys
              </text>
            </>
          ) : null}
          <rect
            x={box.x}
            y={box.y}
            width={box.width}
            height={box.height}
            rx={14}
            strokeWidth={1.5}
            className="fill-bg-elevated stroke-border-primary"
          />
          <BoxText box={box} />
        </g>
      ))}
    </svg>
  );
}
