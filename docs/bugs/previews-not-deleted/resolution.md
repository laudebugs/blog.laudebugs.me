# Resolution: previews are not deleted

Detail: [detail.md](detail.md)

## The fix

The delete command passes `--worker-name blog-laudebugs-me`. The job still checks out nothing, so it never reads a pull request's files while it holds the Cloudflare token.

## How it was checked

| Check | Before | After |
|---|---|---|
| `tests/preview-cleanup.test.ts` | Fails | Passes |

The real deletion runs only when a pull request closes: see the `cleanup` job of the pull request that made this fix.

## Left for later

Previews of pull requests closed before this fix were not deleted by the job. Removing them is a change in the owner's Cloudflare account.
