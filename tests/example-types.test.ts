import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createTypeService, type TypeService } from '@laudebugs/codemirror-ts';
import ts from 'typescript';
import { afterAll, describe, expect, it } from 'vitest';
import { exampleCompilerOptions } from '../src/lib/example-types';
import { readExampleLibs } from '../src/lib/typescript-libs';

const libs = readExampleLibs();
const registry = ts.createDocumentRegistry(true);
const services: TypeService[] = [];
const checked = (source: string) => {
  const service = createTypeService({ ts, libs, registry, compilerOptions: exampleCompilerOptions(ts) });
  services.push(service);
  service.update(source);
  return service;
};
const codes = (source: string) =>
  checked(source)
    .diagnostics()
    .map((diagnostic) => diagnostic.code);
afterAll(() => {
  for (const service of services) service.dispose();
});

describe('types in the editor', () => {
  it.each(readdirSync('examples').filter((name) => name.endsWith('.ts')))('finds nothing wrong with %s', (name) => {
    expect(checked(readFileSync(join('examples', name), 'utf8')).diagnostics()).toEqual([]);
  });

  it.each([
    ['a top-level await', 'console.log(await Promise.resolve(1));'],
    ["a name the worker's globals also use", 'const name = 1;\nconst status = 2;\nconsole.log(name, status);'],
    ['what a worker offers', "setTimeout(() => {}, 1);\nawait fetch('/');"],
  ])('accepts %s, as Run does', (_, source) => {
    expect(codes(source)).toEqual([]);
  });

  it.each([
    ['an import', "import { signal } from '@angular/core';\nconsole.log(signal);", 2307],
    ['the page', 'console.log(window);', 2304],
    ['the document', 'console.log(document);', 2584],
    ['a wrong type', "const count: number = 'one';", 2322],
  ])('reports %s', (_, source, code) => {
    expect(codes(source)).toContain(code);
  });

  it('keeps one editor from seeing the names of another', () => {
    checked('const elsewhere = 1;\nconsole.log(elsewhere);');
    expect(codes('console.log(elsewhere);')).toContain(2304);
  });
});
