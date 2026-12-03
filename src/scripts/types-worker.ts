// TypeScript for the editable examples, off the main thread. Nothing here runs the reader's code.
import { createTypeService, serve } from '@laudebugs/codemirror-ts';
import ts from 'typescript';
import { EXAMPLE_LIBS_PATH, exampleCompilerOptions } from '../lib/example-types';

const libs: Promise<Map<string, string>> = fetch(EXAMPLE_LIBS_PATH).then(async (response) => {
  if (!response.ok) throw new Error(`${EXAMPLE_LIBS_PATH}: ${response.status}`);
  return new Map(Object.entries((await response.json()) as Record<string, string>));
});
// Shared, so a second editor on the page does not parse the libraries again.
const registry = ts.createDocumentRegistry(true);

serve(self, async () =>
  createTypeService({ ts, libs: await libs, registry, compilerOptions: exampleCompilerOptions(ts) }),
);
