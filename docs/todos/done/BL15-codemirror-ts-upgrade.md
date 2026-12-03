# BL15: Update codemirror-ts to 0.13.1

| Field | Value |
|---|---|
| ID | `BL15` |
| Status | `done` |
| Plan | [plan](../../plans/typed-editor.md), D7 |
| Depends on | BL14 |
| ADRs | None |
| Branch | `build/bl15-codemirror-ts-upgrade` |
| PR title | `build: update codemirror-ts to 0.13.1` |
| Size | S (under 200 changed lines) |
| PR | [#58](https://github.com/laudebugs/blog.laudebugs.me/pull/58) |

## Goal

The editable examples run on the current release of `@laudebugs/codemirror-ts`.

## Context

- [The plan](../../plans/typed-editor.md): how the editor uses the package, and the release-age rule (D7).
- 0.12.0 lets a source import files supplied at relative paths, and `serve` no longer gives a new service an empty source. 0.13.0 adds a `links` option and always turns `preserveSymlinks` off. 0.13.1 changes only the README. The blog supplies no files or links.

## Scope

**In scope:** the pinned version, the lockfile, checking the editor in a browser.

**Out of scope:** using files or links in the blog's examples.

## Target files

| File | Change |
|---|---|
| `package.json`, `pnpm-lock.yaml` | (change) 0.13.1 |
| `scripts/dependency-exceptions.json` | (change) this release's entry replaces the 0.11.0 one |
| `docs/agents/ci-and-release.md`, `docs/plans/typed-editor.md` | (change) the version and the decision about its age |

## Steps

- [x] Update the pin and the lockfile.
- [x] Run the checks and tests; try the editor in a real browser.
- [x] Ask the owner about the release-age rule; record the answer.

## Edge cases (must be covered)

| Input | Expected |
|---|---|
| The example as written | No errors |
| A type error typed in | Underlined |
| Run with an error showing | Runs |

## Acceptance criteria

The editor behaves as in BL14, in a real browser, on 0.13.1.

## Tests

The existing tests; a recorded check in headless Chrome.

## Verification

```sh
make check
make test
```

## Docs to update

As in the target files.

## Risks and open questions

0.13.1 is under a week old. The rule allows that only for a known vulnerability, so this release needs the owner's waiver.

## Definition of done

- [x] Claimed: first commit added this file to `ongoing/`
- [x] Follows the applicable guidelines
- [x] `/code-review` run per `AGENTS.md`; findings and fixes in commit messages
- [x] `/writing-review` run on any prose
- [x] `make check` and `make test` green
- [x] Moved `ongoing/` -> `done/` in the last work commit; plan updated; Implementation Record added

## Implementation Record

2026-12-03. No source change was needed. Asked whether to waive the rule for 0.13.1 and merge, which deploys, the owner chose "Waive and merge". The exception for 0.11.0, no longer installed, is removed.

Checked in headless Chrome against a local preview of the built post with the example: nothing of the editor loaded before Edit; the untouched example showed no errors; a wrong type was underlined and explained on hover; suggestions, signature help and a `// ^?` answer appeared; Escape closed them; F12 on a name selected its definition; Run, with the type error still showing, printed the example's output; no page errors. The error was also looked at in the dark theme, and the suggestions in a 390 px wide window. Not checked: Safari, Firefox, real phones.
