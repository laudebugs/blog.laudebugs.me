import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Miniflare comes with Wrangler, so this starts the same runtime that `wrangler dev` would.
const wrangler = createRequire(join(process.cwd(), 'package.json')).resolve('wrangler/package.json');
const { Miniflare, convertV4MiniflareOptions } = createRequire(wrangler)('miniflare');

describe('wrangler.jsonc', () => {
  it('asks for a compatibility date the installed Workers runtime accepts', async () => {
    const date = readFileSync('wrangler.jsonc', 'utf8').match(/"compatibility_date":\s*"([\d-]+)"/)?.[1];
    expect(date).toBeDefined();
    const runtime = new Miniflare(
      convertV4MiniflareOptions({
        compatibilityDate: date,
        modules: true,
        script: 'export default { fetch: () => new Response() }',
      }),
    );
    try {
      await expect(runtime.ready).resolves.toBeDefined();
    } finally {
      await runtime.dispose().catch(() => {});
    }
  });
});
