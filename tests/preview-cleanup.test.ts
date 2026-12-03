import { execFileSync } from 'node:child_process';
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';

const worker = readFileSync('wrangler.jsonc', 'utf8').match(/"name":\s*"([^"]+)"/)?.[1];

// A stand-in for npx that answers as Wrangler would, so nothing reaches Cloudflare.
const bin = mkdtempSync(join(tmpdir(), 'preview-cleanup-'));
writeFileSync(join(bin, 'npx'), '#!/bin/sh\necho "$ANSWER"\nexit "$STATUS"\n');
chmodSync(join(bin, 'npx'), 0o755);
afterAll(() => rmSync(bin, { recursive: true, force: true }));

describe.each(['.github/workflows/preview.yml', 'docs/guides/cloudflare/preview.yml'])('%s', (path) => {
  const cleanup = readFileSync(path, 'utf8').split('\n  cleanup:\n')[1] ?? '';
  const script = (cleanup.split('      - run: |\n')[1] ?? '').split('\n        env:')[0] ?? '';
  const run = (answer: string, status: number) => () =>
    // Without --norc, bash reads ~/.bashrc when Node gives it a socket for stdin.
    execFileSync('bash', ['--noprofile', '--norc', '-e', '-c', script], {
      env: {
        HOME: bin,
        PATH: `${bin}${delimiter}${process.env.PATH}`,
        PR: '1',
        ANSWER: answer,
        STATUS: String(status),
      },
      timeout: 10_000,
      stdio: 'pipe',
    });

  // The cleanup job checks out nothing, so Wrangler has no config file to read the Worker's name from.
  it('names the Worker when it deletes a preview', () => {
    expect(worker).toBeDefined();
    expect(script).toContain(`preview delete --worker-name ${worker} `);
  });

  it('succeeds when the preview is deleted, or was never made', () => {
    expect(run('Deleted', 0)).not.toThrow();
    expect(run('Preview not found [code: 10025]', 1)).not.toThrow();
  });

  it('fails on any other error', () => {
    expect(run('Authentication error [code: 10000]', 1)).toThrow();
  });
});
