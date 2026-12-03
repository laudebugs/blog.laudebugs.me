// The library files the editor's type checker reads, fetched by its worker when a reader goes to edit an example.
import type { APIRoute } from 'astro';
import { readExampleLibs } from '../../lib/typescript-libs';

export const GET: APIRoute = () => new Response(JSON.stringify(Object.fromEntries(readExampleLibs())));
