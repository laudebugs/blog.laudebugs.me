# `wrangler dev` refuses the config

Resolution: [resolution.md](resolution.md)

## What we saw

`wrangler dev` stopped at start: `This Worker requires compatibility date "2026-11-26", but the newest date supported by this server binary is "2026-11-25"`.

## How to reproduce

On `main` at `747bb74`, macOS, 2026-12-03: `pnpm install`, `pnpm build`, `pnpm exec wrangler dev`.

## Measurements

Installed: `wrangler` 4.165.0 with `workerd` 1.20261118.1.

## Cause

`wrangler.jsonc` asked for a date newer than the locked local runtime supports. Nothing in the checks started that runtime, so they stayed green.
