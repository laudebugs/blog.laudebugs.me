# Fonts

| File | Family | Where it is used |
|---|---|---|
| `sentient-200.woff2`, `sentient-200-italic.woff2` | Sentient ExtraLight and its italic | Titles, headings and the brand |
| `general-sans-400.woff2`, `general-sans-400-italic.woff2`, `general-sans-500.woff2`, `general-sans-600.woff2` | General Sans | Reading text and all other text |

Both families come from [Fontshare](https://www.fontshare.com) and were designed by the Indian Type Foundry. Fontshare lists them under the ITF Free Font License ("Closed Source"). The terms were not read when these files were added (2026-12-28): confirm they allow self-hosting in a public repository before keeping the files here. If they do not, load the families from Fontshare's own CSS instead and relax the "no font host" check in `tests/build.test.ts`.

`src/styles/fonts.css` declares them, and Vite fingerprints the files so the site makes no request to a font host. DM Mono and IBM Plex Mono come from `@fontsource` packages.
