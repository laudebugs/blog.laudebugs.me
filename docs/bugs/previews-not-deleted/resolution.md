# Resolution: previews are not deleted

Detail: [detail.md](detail.md)

## The fix

The delete command passes `--worker-name blog-laudebugs-me`, and a preview that was never made (code 10025) no longer fails the job. The job still checks out nothing, so it never reads a pull request's files while it holds the Cloudflare token.

## How it was checked

| Check | Before | After |
|---|---|---|
| `tests/preview-cleanup.test.ts` | Fails | Passes |

The first real deletion ran when [#57](https://github.com/laudebugs/blog.laudebugs.me/pull/57) closed on 2026-12-03: `Preview "pr-57" deleted successfully`. The "not found" case is tested only with a stand-in for Wrangler.

## Left for later

Previews of pull requests closed before this fix were not deleted by the job: likely those of 38, 40 to 44 and 50 to 54. Removing them is a change in the owner's Cloudflare account.
