import { readFileSync } from "node:fs";

// The build drops the comments in packages. GSAP's licence asks for its notice to stay, so the site
// serves it as a file (decision 0012). An update of GSAP must update the file.
it("serves the notice of the GSAP files the site ships", () => {
  const served = readFileSync("public/third-party-notices.txt", "utf8");
  for (const file of ["gsap-core.js", "CSSPlugin.js", "ScrollTrigger.js", "Observer.js"]) {
    const [notice] = readFileSync(`node_modules/gsap/${file}`, "utf8").match(/\/\*!([\s\S]*?)\*\//)!;
    const lines = notice
      .split("\n")
      .map((line) => line.replace(/^[\s/*!]+|[\s*/]+$/g, ""))
      .filter(Boolean);
    expect(lines.length).toBeGreaterThan(3);
    for (const line of lines) expect(served).toContain(line);
  }
});
