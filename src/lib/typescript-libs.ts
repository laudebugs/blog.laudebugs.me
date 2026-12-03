// Reads TypeScript's library files from the installed package, for the build and tests; a browser cannot read them from
// node_modules.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { collectLibs } from '@laudebugs/codemirror-ts';
import { EXAMPLE_LIBS } from './example-types';

export function readExampleLibs(): Map<string, string> {
  // Resolved from the project root, since the build runs this from a bundle somewhere else.
  const directory = dirname(createRequire(join(process.cwd(), 'package.json')).resolve('typescript'));
  return collectLibs(EXAMPLE_LIBS, (name) => readFileSync(join(directory, name), 'utf8'));
}
