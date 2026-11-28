import { useEffect, useState } from "react";
import { cancelRender, continueRender, delayRender, staticFile } from "remotion";
import type { Tokens } from "./tokens";

/** Loads the site colours and fonts that `pnpm --filter explainers prepare-assets` copied into public/. */
export function useAssets(): Tokens | null {
  const [tokens, setTokens] = useState<Tokens | null>(null);
  useEffect(() => {
    const handle = delayRender("tokens and fonts");
    (async () => {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = staticFile("fonts/fonts.css");
      document.head.appendChild(link);
      await new Promise((ok, fail) => {
        link.onload = ok;
        link.onerror = () =>
          fail(
            new Error(
              "The committed public/fonts/fonts.css is missing: restore it with git checkout -- tools/explainers/public/fonts",
            ),
          );
      });
      await Promise.all(
        ['700 40px "Bricolage Grotesque"', "400 28px Geist", '500 26px "Geist Mono"'].map((f) =>
          document.fonts.load(f, "Aa'"),
        ),
      );
      const res = await fetch(staticFile("tokens.json"));
      if (!res.ok) throw new Error("tokens.json is missing: run pnpm --filter explainers prepare-assets");
      setTokens((await res.json()) as Tokens);
      continueRender(handle);
    })().catch((e) => cancelRender(e));
  }, []);
  return tokens;
}
