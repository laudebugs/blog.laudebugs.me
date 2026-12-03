# Suggestions and type errors in the editable examples

- **Status:** Done
- **Date:** 2026-12-03
- **Baseline:** `main` at `35cf44e`, inspected 2026-12-03
- **Asked for by:** the owner
- **Builds on:** [astro-rebuild](astro-rebuild.md), BL6 (live examples)
- **Todos:** [BL14](../todos/done/BL14-typed-editor.md), [BL15](../todos/done/BL15-codemirror-ts-upgrade.md)

## 1. Goal

A reader who edits a live example gets TypeScript's suggestions and sees type errors while typing, in their browser. We know it works when that holds in a real browser, a post that is only read downloads nothing new, and every example in `examples/` shows no errors as written.

## 2. What the system does today

As of 2026-12-03. `src/components/Example.astro` shows a tested file from `examples/` with its recorded output. Edit loads CodeMirror (`src/scripts/code-editor.ts`) with highlighting only; Run strips the types with Sucrase and executes the code in a web worker (`src/runner/`), so a type error is never reported. The runner refuses `import` and `export` and wraps the code in an async function. One post has an example.

## 3. What is used

[`@laudebugs/codemirror-ts`](https://github.com/laudebugs/laudebugs/tree/main/packages/codemirror-ts) 0.13.1 (MIT; 0.11.0 until BL15), the owner's package: a TypeScript language service in a web worker, with CodeMirror extensions. It needs `@codemirror/autocomplete` (MIT) and `@codemirror/lint` (MIT). The blog already depends on TypeScript 6.0.3, which it supports.

Measured 2026-12-03 on a prototype build, gzipped with `gzip -9`:

| Download | Size | When |
|---|---|---|
| The worker, TypeScript included | 986 KB | A reader presses Edit |
| TypeScript's library files | 178 KB, of which `lib.webworker.d.ts` is 128 KB | The same |
| The editor and what it imports | 169 KB, up from 147 KB | The same |

## 4. Decisions

- **D1. One worker for the page, a document for each editor, one shared document registry.** Examples cannot import, so documents are not grouped.
- **D2. Types describe the runner.** Libraries `es2022` and `webworker`, and every example treated as a module, which makes a top-level `await` valid and keeps an example's names from clashing with the worker's. A test checks every file in `examples/` this way. Declaring only `console` would save about 130 KB but report `setTimeout` and `fetch`, which work, as unknown (opinion: not worth it).
- **D3. Nothing new downloads until Edit is pressed.** The package suggests starting earlier, when the page is idle; that would cost every reader of the post about 1.3 MB (opinion: too much for a feature most will not use). Starting when the pointer or focus reaches Edit was rejected too: tabbing past it to Run would download as much, to save a moment.
- **D4. On:** suggestions with their documentation, signature help, go to definition within the example, error underlines, types on hover and `// ^?` comments. **Off:** auto imports, since the runner refuses imports.
- **D5. Type checking never blocks.** Run works with errors showing. The figure says whether types are loading, checked or unavailable, and without them the editor works as it does today.
- **D6. The site serves the library files** as `/assets/typescript-libs.json`, built from the installed TypeScript. No other host is asked.
- **D7. The release-age rule applies to this package too.** 0.11.0 was published 2026-12-03 at 06:56 UTC, under a week before this work. The rule allows a newer release only for a known vulnerability ([ci-and-release](../agents/ci-and-release.md)); the owner waived it for this release the same day. The owner also waived it for 0.13.1, published at 15:33 UTC that day ([BL15](../todos/done/BL15-codemirror-ts-upgrade.md)).

## 5. Order of work

| Todo | What | Depends on |
|---|---|---|
| BL14 | The typed editor | BL6 |
| BL15 | The package at 0.13.1 | BL14 |

## 6. Risks and open questions

- About 1.3 MB on first edit. On a slow connection the reader types for a while before suggestions arrive.
- The checker and Run differ in two ways: an `export` checks cleanly but Run refuses it, and a top-level `return` runs but is reported as an error. Neither is in any example.
- Phones, Safari and Firefox are unchecked; checks are made in Chrome.
- The sandboxed `console` has only `log`, `info`, `warn` and `error`, but the types offer all of `console`.

## Outcome

2026-12-03. BL14 built the typed editor as planned ([record](../todos/done/BL14-typed-editor.md)). Phones, Safari and Firefox are unchecked.

2026-12-03. BL15 moved to 0.13.1 with no source change.
