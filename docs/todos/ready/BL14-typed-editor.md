# BL14: Suggestions and type errors in the editable examples

| Field | Value |
|---|---|
| ID | `BL14` |
| Status | `ready` |
| Plan | [plan](../../plans/typed-editor.md), D1 to D7 |
| Depends on | BL6 |
| ADRs | None |
| Branch | `feat/bl14-typed-editor` |
| PR title | `feat: check types as a reader edits an example` |
| Size | M |
| PR | — |

## Goal

A reader editing a live example gets suggestions, signature help, hovers and type errors.

## Context

- [The plan](../../plans/typed-editor.md): decisions and measured sizes.
- The package's README says how to serve its worker and library files.

## Scope

**In scope:** the dependency, the worker, the library file endpoint, the editor extensions and their colours, loading on intent, the figure's status text, tests.

**Out of scope:** imports in examples; types of packages; a browser test harness.

## Target files

| File | Change |
|---|---|
| `package.json`, `pnpm-lock.yaml` | (change) `@laudebugs/codemirror-ts` 0.11.0, `@codemirror/autocomplete` 6.20.4, `@codemirror/lint` 6.9.8, pinned |
| `src/lib/example-types.ts` | (new) libraries, compiler options and the address of the library files, shared by worker, build and test |
| `src/lib/typescript-libs.ts` | (new) reads the library files from the installed TypeScript |
| `src/pages/assets/typescript-libs.json.ts` | (new) serves them |
| `src/scripts/types-worker.ts` | (new) the language service |
| `src/scripts/editor-types.ts` | (new) one worker, a client per editor |
| `src/scripts/code-editor.ts`, `src/scripts/example.ts` | (change) extensions, popup colours, loading on intent, status text |
| `tests/example-types.test.ts` | (new) every example checks cleanly; what the types allow and refuse |
| `tests/examples.test.ts` | (change) the built page loads no TypeScript; the worker and library files are built |

## Steps

- [ ] Add the dependencies.
- [ ] Write the shared options, the endpoint and the worker.
- [ ] Add the extensions to the editor; style popups for both themes; attach them to `document.body` so the figure cannot clip them.
- [ ] Start loading on `pointerenter` or `focus` of Edit; show the status in the figure.
- [ ] Tests, then browser checks.

## Edge cases (must be covered)

| Input | Expected |
|---|---|
| An example as written | No errors |
| A top-level `await`; `const name = 1` | No errors |
| An `import` | An error, as Run refuses it |
| `window` or `document` | An error: the runner has neither |
| The library files fail to load | The figure says type checking is unavailable; editing and Run work |
| Two editors on a page | One worker; neither sees the other's names |
| Escape with a suggestion list open | Closes the list; a second Escape leaves the editor |

## Acceptance criteria

- In Chrome: suggestions, an error underline, a hover, signature help and a `// ^?` answer on an edited example, in light and dark and at 390 pixels wide, with no page errors.
- Before the pointer or focus reaches Edit, no editor, worker or library file is requested.

## Tests

Vitest: the edge cases the service can show, and the built files.

## Verification

```sh
make check
make test
```

## Docs to update

`docs/agents/layout.md`, the plan.

## Risks and open questions

The release-age check fails until 2026-12-10 06:56 UTC (plan D7).

## Definition of done

- [ ] Claimed: first commit moved this file `ready/` -> `ongoing/`
- [ ] Follows the applicable guidelines
- [ ] `/code-review` run per `AGENTS.md`; findings and fixes in commit messages
- [ ] `/writing-review` run on any prose
- [ ] `make check` and `make test` green
- [ ] Moved `ongoing/` -> `done/` in the last work commit; plan updated; Implementation Record added
