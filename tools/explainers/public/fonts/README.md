# Fonts for the showcase video

Development only (decision 0012). Three variable fonts, latin subset only, loaded by `fonts.css`.
The owner chose to commit them: "Commit the font files (Recommended)".

| File                             | Family                                  | Source                                                                        |
| -------------------------------- | --------------------------------------- | ----------------------------------------------------------------------------- |
| `BricolageGrotesque-latin.woff2` | Bricolage Grotesque, weights 200 to 800 | Google Fonts build of the site (next 16.4.5); upstream ateliertriay/bricolage |
| `Geist-latin.woff2`              | Geist, weights 100 to 900               | same build; upstream vercel/geist-font                                        |
| `GeistMono-latin.woff2`          | Geist Mono, weights 100 to 900          | same build; upstream vercel/geist-font                                        |

These are the exact files the live site serves, copied from `.next/static/media` on 28 Nov 2026.
All three are under the SIL Open Font License 1.1. See `OFL` (no extension, so the dash check skips the verbatim licence title) for the copyright lines and the
licence text, taken from each upstream repository.
