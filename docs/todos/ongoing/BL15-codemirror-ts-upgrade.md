# BL15: Update codemirror-ts to 0.13.1

| Field | Value |
|---|---|
| ID | `BL15` |
| Status | `ongoing` |
| Plan | [plan](../../plans/typed-editor.md), D7 |
| Depends on | BL14 |
| ADRs | None |
| Branch | `build/bl15-codemirror-ts-upgrade` |
| PR title | `build: update codemirror-ts to 0.13.1` |
| Size | S (under 200 changed lines) |
| PR | — |

## Goal

The editable examples run on the current release of `@laudebugs/codemirror-ts`.

## Context

- [The plan](../../plans/typed-editor.md): how the editor uses the package, and the release-age rule (D7).
- 0.12.0 and 0.13.0 add files at paths and links; 0.13.1 changes the README.

## Scope

**In scope:** the pinned version, the lockfile, checking the editor in a browser.

**Out of scope:** using files or links in the blog's examples.

## Target files

| File | Change |
|---|---|
| `package.json`, `pnpm-lock.yaml` | (change) 0.13.1 |
| `scripts/dependency-exceptions.json` | (change) the entry for this release, if the owner allows it |
| `docs/agents/ci-and-release.md`, `docs/plans/typed-editor.md` | (change) the version and the decision about its age |

## Steps

- [ ] Update the pin and the lockfile.
- [ ] Run the checks and tests; try the editor in a real browser.
- [ ] Ask the owner about the release-age rule; record the answer.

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

0.13.1 is under a week old. The rule allows that only for a known vulnerability or by the owner's waiver.

## Definition of done

- [ ] Claimed: first commit moved this file `ready/` -> `ongoing/`
- [ ] Follows the applicable guidelines
- [ ] `/code-review` run per `AGENTS.md`; findings and fixes in commit messages
- [ ] `/writing-review` run on any prose
- [ ] `make check` and `make test` green
- [ ] Moved `ongoing/` -> `done/` in the last work commit; plan updated; Implementation Record added
