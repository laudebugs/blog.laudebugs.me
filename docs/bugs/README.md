# Bugs

One folder per diagnosed bug, named for the **symptom** (`viewer-blurry-at-zoom`), not the cause. A bug fix needs no todo: this folder is the record. Method: [guidelines/bug-triage.md](../guidelines/bug-triage.md).

Each folder holds a short `README.md` listing its files, and two files that link to each other. Copy from [TEMPLATE-detail.md](TEMPLATE-detail.md) and [TEMPLATE-resolution.md](TEMPLATE-resolution.md). Add a row below in the same PR.

| Bug | Symptom | Cause | Fixed in |
|---|---|---|---|
| [line-numbers-over-code](line-numbers-over-code/detail.md) | Code shows through the line numbers of an edited example scrolled sideways | Transparent editor gutter | [#50](https://github.com/laudebugs/blog.laudebugs.me/pull/50) |
| [local-wrangler-dev-rejects-config](local-wrangler-dev-rejects-config/detail.md) | `wrangler dev` fails at start | `compatibility_date` newer than the locked runtime | [#55](https://github.com/laudebugs/blog.laudebugs.me/pull/55) |
| [previews-not-deleted](previews-not-deleted/detail.md) | The preview cleanup job fails when a pull request closes | Wrangler could not find the Worker's name | [#57](https://github.com/laudebugs/blog.laudebugs.me/pull/57) |
