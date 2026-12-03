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

/** Starts the worker. One that cannot start is ended, so that the next editor tries again with a new one. */
function startWorker(): WorkerClient {
  const worker = new Worker(new URL('./types-worker.ts', import.meta.url), { type: 'module' });
  const client = connect(worker);
  client.ready.catch(() => {
    client.dispose();
    worker.terminate();
    if (first === client) first = undefined;
  });
  return client;
}

/** Called as an editor is made, so TypeScript, a large download, starts only for a reader who edits. */
export function typeSupport(): TypeSupport {
  // The client that `connect` returned is the first editor's; each later one opens its own.
  const client = first ? first.open() : startWorker();
  first ??= client;
  return { extension: typescript(client, { twoslash: true }), ready: client.ready };
}
