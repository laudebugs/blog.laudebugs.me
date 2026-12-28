#!/usr/bin/env node
// Downloads the two Fontshare families into src/assets/fonts at build time, instead of keeping them in the repository.
// The ITF Free Font License lets us self-host the fonts on this site (section 01) but forbids making the font files
// available to anyone else, "through any ... repository" included (section 02), and this repository is public. So the
// files are fetched from Fontshare's official download, unchanged, checked against the hashes below, and git-ignored.
// The deployed site still serves them from its own domain.
//   node scripts/fetch-fonts.mjs
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { unzipSync } from 'fflate';

export const OUT = 'src/assets/fonts';

/** `file`: its name inside Fontshare's zip. `as`: the name the site uses. `sha256`: of the file as Fontshare ships it. */
export const FAMILIES = [
  {
    slug: 'sentient',
    files: [
      { file: 'Sentient-Extralight.woff2', as: 'sentient-200.woff2', sha256: 'a6d162aa30da7c35a20eed09a8271eebacb3ce114d09b9c109db7730932e8beb' },
      { file: 'Sentient-ExtralightItalic.woff2', as: 'sentient-200-italic.woff2', sha256: 'e657785752f06099f0a57e3eae603a36406477329c60f8655fe31d0c29e54b74' },
    ],
  },
  {
    slug: 'general-sans',
    files: [
      { file: 'GeneralSans-Regular.woff2', as: 'general-sans-400.woff2', sha256: '1336dc6137440a94f87d883bcc3ee26bdbd580606d61e89e6e530757d9328886' },
      { file: 'GeneralSans-Italic.woff2', as: 'general-sans-400-italic.woff2', sha256: '186b415348302ff7dc244db0805c113f392ab523e59a0b553fb0b861ab19f030' },
      { file: 'GeneralSans-Medium.woff2', as: 'general-sans-500.woff2', sha256: '0168813e5da4bb7fcbffbe1305cc4932220772ff26c0488c5d62e28f579aa5ae' },
      { file: 'GeneralSans-Semibold.woff2', as: 'general-sans-600.woff2', sha256: '225c2c18bd1cebdd9c4aedc07201d5a5fd086f44d5418c09bce308a0832ccfcf' },
    ],
  },
];

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

/** True when every file of the family is already in `dir` and matches its hash. */
export function isPresent(family, dir = OUT) {
  return family.files.every(({ as, sha256: hash }) => existsSync(join(dir, as)) && sha256(readFileSync(join(dir, as))) === hash);
}

/** Writes the family's files from Fontshare's zip, refusing any file whose hash is not the pinned one. */
export function extractFamily(zipBytes, family, dir = OUT) {
  const entries = unzipSync(zipBytes, { filter: (entry) => family.files.some(({ file }) => entry.name.endsWith(`/${file}`)) });
  mkdirSync(dir, { recursive: true });
  for (const { file, as, sha256: hash } of family.files) {
    const name = Object.keys(entries).find((entry) => entry.endsWith(`/${file}`));
    if (!name) throw new Error(`${family.slug}: ${file} is not in Fontshare's download`);
    const bytes = entries[name];
    if (sha256(bytes) !== hash) {
      throw new Error(`${file} from Fontshare no longer matches the pinned hash. Fontshare may have released a new version: check it and update the hashes in scripts/fetch-fonts.mjs.`);
    }
    writeFileSync(join(dir, as), bytes);
  }
}

async function main() {
  for (const family of FAMILIES) {
    if (isPresent(family)) continue;
    console.log(`fonts: downloading ${family.slug} from Fontshare`);
    const response = await fetch(`https://api.fontshare.com/v2/fonts/download/${family.slug}`, { signal: AbortSignal.timeout(60_000) });
    if (!response.ok) throw new Error(`${family.slug}: Fontshare answered ${response.status}`);
    extractFamily(new Uint8Array(await response.arrayBuffer()), family);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error) => {
    console.error(`fonts: ${error.message}`);
    process.exit(1);
  });
}
