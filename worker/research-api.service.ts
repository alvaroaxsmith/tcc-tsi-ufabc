import { parseResearchBatch } from '../src/domain/research/research-event.model';
import { toCsv } from './research-csv.util';
import type { ResearchEventStore } from './research-store.port';

export const MAXIMUM_BODY_BYTES = 64 * 1024;
const EVENTS_PATH = '/api/research/events';
const EXPORT_PATH = '/api/research/export';
const BEARER_PREFIX = 'Bearer ';

const status = (code: number): Response => new Response(null, { status: code });

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

function sameSecret(given: string, expected: string): boolean {
  if (given.length !== expected.length) return false;
  let difference = 0;
  for (let i = 0; i < expected.length; i++) difference |= given.charCodeAt(i) ^ expected.charCodeAt(i);
  return difference === 0;
}

async function storeEvents(request: Request, store: ResearchEventStore, now: () => Date): Promise<Response> {
  const declaredLength = Number(request.headers.get('content-length') ?? 0);
  if (declaredLength > MAXIMUM_BODY_BYTES) return status(413);
  const text = await request.text();
  if (new TextEncoder().encode(text).length > MAXIMUM_BODY_BYTES) return status(413);
  const events = parseResearchBatch(parseJson(text));
  if (!events) return status(400);
  await store.insert(events, now().toISOString());
  return status(204);
}

async function exportEvents(request: Request, store: ResearchEventStore, exportToken: string | undefined, now: () => Date): Promise<Response> {
  if (!exportToken) return status(503);
  const authorization = request.headers.get('authorization') ?? '';
  const given = authorization.startsWith(BEARER_PREFIX) ? authorization.slice(BEARER_PREFIX.length) : '';
  if (!sameSecret(given, exportToken)) return status(401);
  const fileName = `eventos-pesquisa-${now().toISOString().slice(0, 10)}.csv`;
  return new Response(toCsv(await store.all()), {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="${fileName}"`,
      'cache-control': 'no-store',
    },
  });
}

export async function handleResearchRequest(
  request: Request,
  store: ResearchEventStore,
  exportToken: string | undefined,
  now: () => Date,
): Promise<Response> {
  const { pathname } = new URL(request.url);
  if (pathname === EVENTS_PATH) return request.method === 'POST' ? storeEvents(request, store, now) : status(405);
  if (pathname === EXPORT_PATH) return request.method === 'GET' ? exportEvents(request, store, exportToken, now) : status(405);
  return status(404);
}
