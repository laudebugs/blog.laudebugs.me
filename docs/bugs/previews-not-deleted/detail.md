# Previews are not deleted when a pull request closes

Resolution: [resolution.md](resolution.md)

## What we saw

The `cleanup` job of the Preview workflow failed with `Required Worker name missing. Please specify the Worker name in your Wrangler configuration file, or pass it with --worker-name <worker-name>.`

## How to reproduce

Close or merge any pull request from a branch of this repository.

## Measurements

Of the 40 newest Preview runs on 2026-12-03, every one whose `cleanup` job ran had failed, the oldest on 2026-11-26. One log was read (pull request 54); the others were not.

## Cause

The job checks out nothing, so Wrangler 4.165.0 finds no `wrangler.jsonc` to take the Worker's name from.
