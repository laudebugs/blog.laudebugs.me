# Previews are not deleted when a pull request closes

Resolution: [resolution.md](resolution.md)

## What we saw

The `cleanup` job of the Preview workflow failed with `Required Worker name missing. Please specify the Worker name in your Wrangler configuration file, or pass it with --worker-name <worker-name>.`

## How to reproduce

Close or merge a pull request from a branch of this repository, as someone other than Dependabot (the job is skipped for it).

## Measurements

Of the 40 newest Preview runs on 2026-12-03, all 11 whose `cleanup` job ran had failed, the oldest on 2026-11-26. Nine failed with the error above. The other two (Dependabot pull requests 34 and 35, 2026-11-28) failed for a missing `CLOUDFLARE_API_TOKEN`.

## Cause

The job checks out nothing, so Wrangler 4.165.0 finds no `wrangler.jsonc` to take the Worker's name from.
