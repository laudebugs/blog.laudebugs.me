import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { strToU8, zipSync } from 'fflate';
import { afterEach, describe, expect, it } from 'vitest';
import { extractFamily, FAMILIES, isPresent } from '../scripts/fetch-fonts.mjs';

const hash = (text: string) => createHash('sha256').update(text).digest('hex');
const dirs: string[] = [];
const tempDir = () => {
  const dir = mkdtempSync(join(tmpdir(), 'fonts-test-'));
  dirs.push(dir);
  return dir;
};
afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

const family = { slug: 'demo', files: [{ file: 'Demo-Regular.woff2', as: 'demo-400.woff2', sha256: hash('regular') }] };
const zipOf = (text: string) =>
  zipSync({
    'Demo_Complete/Fonts/WEB/fonts/Demo-Regular.woff2': strToU8(text),
    'Demo_Complete/Fonts/WEB/fonts/Demo-Bold.woff2': strToU8('bold'),
  });

describe('fetch-fonts', () => {
  it('writes the file the family asks for, under the name the site uses, and ignores the rest of the zip', () => {
    const dir = tempDir();
    extractFamily(zipOf('regular'), family, dir);
    expect(readFileSync(join(dir, 'demo-400.woff2'), 'utf8')).toBe('regular');
    expect(existsSync(join(dir, 'Demo-Bold.woff2'))).toBe(false);
    expect(isPresent(family, dir)).toBe(true);
  });

  it('refuses a file that does not match its pinned hash and writes nothing', () => {
    const dir = tempDir();
    expect(() => extractFamily(zipOf('tampered'), family, dir)).toThrow(/no longer matches the pinned hash/);
    expect(existsSync(join(dir, 'demo-400.woff2'))).toBe(false);
  });

  it('says which file is missing from a download', () => {
    const missing = { slug: 'demo', files: [{ file: 'Demo-Italic.woff2', as: 'demo-i.woff2', sha256: hash('x') }] };
    expect(() => extractFamily(zipOf('regular'), missing, tempDir())).toThrow(
      /Demo-Italic.woff2 is not in Fontshare's download/,
    );
  });

  it('reports a family as absent until its files are there', () => {
    expect(isPresent(family, tempDir())).toBe(false);
  });

  it('pins the Sentient files the stylesheet loads', () => {
    const names = FAMILIES.flatMap((f: { files: { as: string }[] }) => f.files.map((file) => file.as)).sort();
    const css = readFileSync('src/styles/fonts.css', 'utf8');
    for (const name of names) expect(css, name).toContain(name);
    expect(names).toHaveLength(2);
  });
});
