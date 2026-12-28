# Commands

`make help` is the source of truth. CI runs the same targets, so green locally means green in CI.

| Command | What it runs |
|---|---|
| `make check` | `check-docs` + `check-code` |
| `make check-docs` | `scripts/check-todos.mjs` (board consistency), `scripts/check-doc-indexes.mjs` (every doc is indexed) |
| `make check-code` | `pnpm run check`: Biome, `astro check` and `tsc` on the Astro site (the dependency check arrives with BL10; duplication: `.jscpd.json` is ready, `npx jscpd .`) |
| `make test` | `pnpm run test`: Vitest, including one real `astro build` into a temporary folder (there are no end-to-end browser tests by the owner's decision; look at changed pages in a browser by hand); it also runs every file in `examples/` and compares it with its `.out.txt` |
| `make fmt` | `pnpm run fmt`: Biome formats the Astro site's code |
| `make todos` | Prints the derived todo board |
| `make doctor` | Verifies git, gh, node and pnpm are installed |
| `make ci` | `check` + `test`: the whole fast lane |

## The Astro site

| Script | What it does |
|---|---|
| `pnpm dev` | Dev server (http://localhost:4321). First downloads the fonts if they are missing (see below) |
| `pnpm build` | Downloads the fonts if missing, then a static build into `dist/`, then `pagefind --site dist` writes the search index to `dist/pagefind/` (config in `pagefind.yml`). `pnpm dev` has no index, so the dialog says search needs the built site; use `build` then `preview` to try search |
| `pnpm preview` | Serves `dist/` |
| `pnpm check` | Biome, `astro check --tsconfig tsconfig.site.json`, `tsc -p tsconfig.site.json` |
| `pnpm test` | Vitest (its global setup also downloads the fonts if missing, so the first run needs network access) |
| `node scripts/fetch-fonts.mjs` | Downloads Sentient and General Sans from Fontshare into `src/assets/fonts`, checks each file against its pinned hash, and does nothing when they are already there. `dev`, `build` and the tests run it for you |

Astro's anonymous telemetry is switched off in these scripts.

## Pin tool versions in one place

Node is pinned by `.nvmrc` (24) and `engines` (`>=22`); pnpm by `packageManager` in `package.json`. `make doctor` checks that node and pnpm exist.
