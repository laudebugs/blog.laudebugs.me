# Resolution: `wrangler dev` refuses the config

Detail: [detail.md](detail.md)

## The fix

`compatibility_date` is now `2026-11-25`.

## How it was checked

| Check | Before | After |
|---|---|---|
| `wrangler dev`, then a request for `/` | Fails at start | 200 |
| `tests/compatibility-date.test.ts` | Fails | Passes |

## Left for later

Nothing. A later date needs a Wrangler release whose runtime supports it; the test fails if the date gets ahead.
