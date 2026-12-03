import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const worker = readFileSync('wrangler.jsonc', 'utf8').match(/"name":\s*"([^"]+)"/)?.[1];

describe.each(['.github/workflows/preview.yml', 'docs/guides/cloudflare/preview.yml'])('%s', (path) => {
  // The cleanup job checks out nothing, so Wrangler has no config file to read the Worker's name from.
  it('names the Worker when it deletes a preview', () => {
    const command = readFileSync(path, 'utf8')
      .split('\n')
      .find((line) => line.includes('preview delete'));
    expect(worker).toBeDefined();
    expect(command).toContain(`--worker-name ${worker} `);
  });
});
