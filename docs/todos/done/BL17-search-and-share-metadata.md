# BL17: Give search engines and share previews what they need

| Field | Value |
|---|---|
| ID | `BL17` |
| Status | `done` |
| Plan | [plan](../../plans/astro-rebuild.md) |
| Depends on | None |
| ADRs | None |
| Branch | `feat/seo` |
| PR title | `feat(seo): fix canonical addresses and add share and search metadata` |
| Size | M |
| PR | — |

## Goal

Make the blog easier to find. Search engines get the address Cloudflare serves, a description of each post and its author, and shared links show a title and a picture.

## Context

On 2027-01-01 every canonical address and sitemap entry ended in a slash, which Cloudflare answers with a 307 redirect. No page had share tags or structured data, and no `robots.txt` named the sitemap.

## Scope

**In scope:** canonical and sitemap addresses, share tags, structured data, `robots.txt`, post descriptions, cover image sizes, and tag links.

**Out of scope:** Cloudflare settings and Google Search Console, which the owner manages.

## Target files

| File | Change |
|---|---|
| `src/lib/seo.ts` | (new) served addresses and schema.org data |
| `src/layouts/Base.astro`, `src/layouts/Article.astro` | canonical, share tags, structured data |
| `src/lib/post-schema.ts`, `src/content/posts/` | optional `description`, set on 21 posts |
| `public/robots.txt`, `public/og-image.png` | (new) |
| `public/assets/post-covers/` | 13 covers made smaller |

## Steps

- [x] Build the helpers, tags and data; write the descriptions; shrink the covers.

## Edge cases (must be covered)

| Input | Expected |
|---|---|
| A cross-post | Its canonical, `og:url` and structured data name the original |
| A title with `</script>` in it | Cannot close the structured data's script element |
| The tag `node.js` | Links to `/topics/node-js`, the page that exists |

## Acceptance criteria

Every address in the sitemap answers 200 without a redirect and names itself as canonical.

## Tests

`tests/seo.test.ts` and "what search engines and share previews read" in `tests/site.test.ts`.

## Verification

```sh
make check
make test
```

## Docs to update

`README.md` (writing posts).

## Risks and open questions

None.

## Definition of done

- [x] `make check` and `make test` green

## Implementation Record

2027-01-01: built as described. Served with `wrangler dev`, all 63 sitemap addresses answered 200 and matched their canonical address. Results in Google can be checked only after the deploy.
