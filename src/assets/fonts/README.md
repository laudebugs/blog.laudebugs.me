# Fonts

The `.woff2` files in this folder are **not in git**. `scripts/fetch-fonts.mjs` downloads them from Fontshare when you run `pnpm dev`, `pnpm build` or `pnpm test`, checks each against a pinned SHA-256 hash, and writes them here unchanged.

| File                                                                                                          | Family                             | Where it is used                |
| ------------------------------------------------------------------------------------------------------------- | ---------------------------------- | ------------------------------- |
| `sentient-200.woff2`, `sentient-200-italic.woff2`                                                             | Sentient ExtraLight and its italic | Titles, headings and the brand  |
| `general-sans-400.woff2`, `general-sans-400-italic.woff2`, `general-sans-500.woff2`, `general-sans-600.woff2` | General Sans                       | Reading text and all other text |

## Why they are fetched, not committed

Both families are by the Indian Type Foundry and are licensed under the ITF Free Font License (FFL) 2.0, read on 2026-12-28 from the licence file in Fontshare's own download:

- Section 01 lets us self-host the fonts on our own website with `@font-face`, and calls that permitted and recommended.
- Section 02 forbids making the font files available to anyone else, including through "any website ... repository ... or publicly accessible servers", and forbids modifying them (subsetting, converting or renaming the font's own data).

This repository is public, so committing the files would break section 02. Downloading them at build time and serving them from our own domain keeps to section 01. The files are served unchanged.

## Updating

If Fontshare ships a new version, the build stops with "no longer matches the pinned hash". Check the new files, then update the hashes in `scripts/fetch-fonts.mjs`. `src/styles/fonts.css` declares the fonts, and Vite fingerprints the files so the site makes no request to a font host. DM Mono and IBM Plex Mono come from `@fontsource` packages.
