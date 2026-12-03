// What the live examples' types are made of, shared by the browser's type checker, the build that writes its library
// files and the tests.

/**
 * The runner executes an example in a web worker, so that is the environment its types describe. The package treats
 * every source as a module, so a top-level `await`, and a name such as `name`, check as they run.
 */
export const EXAMPLE_LIBS = ['es2022', 'webworker'] as const;

export const EXAMPLE_LIBS_PATH = '/assets/typescript-libs.json';
