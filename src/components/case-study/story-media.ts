/**
 * Where the scroll story runs. The width is the `stage` breakpoint (tokens.css), where the steps
 * stand beside the diagram; below 43.75rem (700 px) of height the diagram and a step do not fit
 * together. Both are in rem, because the story grows with the visitor's text size.
 */
export const storyMedia =
  "(min-width: 53.8125rem) and (min-height: 43.75rem) and (prefers-reduced-motion: no-preference)";
