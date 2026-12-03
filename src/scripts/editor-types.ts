// Suggestions and type errors for the editable examples. One worker serves every editor on the page.

import type { Extension } from '@codemirror/state';
import { connect, type WorkerClient } from '@laudebugs/codemirror-ts';
import { typescript } from '@laudebugs/codemirror-ts/codemirror';

let first: WorkerClient | undefined;

export interface TypeSupport {
  extension: Extension;
  /** Rejects if TypeScript could not be had. The editor still works, without suggestions or errors. */
  ready: Promise<void>;
}

/** Called as an editor is made, so TypeScript, a large download, starts only for a reader who edits. */
export function typeSupport(): TypeSupport {
  // The client that `connect` returned is the first editor's; each later one opens its own.
  const client = first
    ? first.open()
    : connect(new Worker(new URL('./types-worker.ts', import.meta.url), { type: 'module' }));
  first ??= client;
  return { extension: typescript(client, { twoslash: true }), ready: client.ready };
}
