# BL16: Cross-post the browser agent article from buildanagent.fyi

| Field | Value |
|---|---|
| ID | `BL16` |
| Status | `ongoing` |
| Plan | None: one post and one front matter field |
| Depends on | None |
| ADRs | None |
| Branch | `feat/cross-post-browser-agent` |
| PR title | `feat: cross-post the browser agent article` |
| Size | M |
| PR | — |

## Goal

Publish "Can a Browser Tab Run an Agent Loop?" on this blog as a copy whose canonical address is the original on buildanagent.fyi.

## Context

- The original is [laudebugs/buildanagent pull request 586](https://github.com/laudebugs/buildanagent/pull/586). Its address will be `https://buildanagent.fyi/blog/running-an-agent-in-a-browser/`.
- The code blocks and the five figures are copies, so an edit to the original has to be made here too.

## Scope

**In scope:** the post, its figures, and an optional `canonicalUrl` field that sets the canonical link, the credit line and the sitemap filter.

**Out of scope:** publishing the original.

## Steps

- [x] Add `canonicalUrl` to the schema, the layouts, the Markdown copy and the sitemap filter
- [x] Add the post and its figures
- [x] Draw the figures in the blog's own fonts and colours
- [ ] Publish the original, then compare this copy with its final text
- [ ] Set `publishedOn` to the date the original went live

## Acceptance criteria

- The post names the original as its only canonical address, credits it and is absent from the sitemap.
- Every other post keeps its own canonical address.
- The original answers 200 before this merges.

## Verification

```sh
make check
make test
curl -sI https://buildanagent.fyi/blog/running-an-agent-in-a-browser/
```
