// How TypeScript reads a live example, shared by the type checker in the browser, the build that writes its library
// files and the test that checks every example against both.
import type ts from 'typescript';

/** The runner executes an example in a web worker, so that is the environment its types describe. */
export const EXAMPLE_LIBS = ['es2022', 'webworker'] as const;

export const EXAMPLE_LIBS_PATH = '/assets/typescript-libs.json';

/**
 * The runner wraps an example in an async function: `await` works at the top, and a name such as `name` or `status` is
 * the example's own. TypeScript says the same of a file it takes to be a module.
 */
export const exampleCompilerOptions = (compiler: typeof ts): ts.CompilerOptions => ({
  moduleDetection: compiler.ModuleDetectionKind.Force,
});
